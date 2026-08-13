import fs from "node:fs";
import path from "node:path";
import { Document, Page, Text, View, StyleSheet, Image, Font } from "@react-pdf/renderer";
import type { QuotationDocumentData } from "@/components/quotations/quotation-document";
import { formatINR, formatDate } from "@/lib/format";

// Helvetica (the @react-pdf/renderer default) has no ₹ glyph, so we embed
// Noto Sans — it covers the Indian Rupee sign and renders identically
// across environments without depending on system fonts. Reading the font
// into a Buffer (rather than handing Font.register a path string) keeps
// this working after Next.js's serverless output-file tracing.
function loadFont(fileName: string) {
  const buffer = fs.readFileSync(path.join(process.cwd(), "src/lib/pdf/fonts", fileName));
  return `data:font/ttf;base64,${buffer.toString("base64")}`;
}

Font.register({
  family: "Noto Sans",
  fonts: [
    { src: loadFont("NotoSans-Regular.ttf"), fontWeight: 400 },
    { src: loadFont("NotoSans-SemiBold.ttf"), fontWeight: 600 },
    { src: loadFont("NotoSans-Bold.ttf"), fontWeight: 700 },
  ],
});
Font.registerHyphenationCallback((word) => [word]);

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontSize: 10,
    fontFamily: "Noto Sans",
    color: "#18181b",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "#e4e4e7",
    paddingBottom: 16,
    marginBottom: 16,
  },
  logo: { width: 40, height: 40, marginRight: 10, borderRadius: 4 },
  businessName: { fontSize: 14, fontWeight: 700, marginBottom: 2 },
  muted: { color: "#71717a" },
  right: { textAlign: "right" },
  label: {
    fontSize: 8,
    color: "#a1a1aa",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 3,
  },
  section: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "#e4e4e7",
    paddingVertical: 14,
    marginBottom: 2,
  },
  col: { width: "48%" },
  table: { marginVertical: 14 },
  tableHeaderRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#e4e4e7",
    paddingBottom: 6,
    marginBottom: 4,
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 0.5,
    borderBottomColor: "#f4f4f5",
    paddingVertical: 5,
  },
  thName: { width: "20%" },
  thDesc: { width: "26%" },
  thQty: { width: "10%", textAlign: "right", paddingRight: 8 },
  thUnit: { width: "12%", paddingLeft: 4 },
  thRate: { width: "14%", textAlign: "right", paddingRight: 8 },
  thAmount: { width: "16%", textAlign: "right" },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: 220,
    marginLeft: "auto",
    paddingVertical: 3,
  },
  summaryTotal: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: 220,
    marginLeft: "auto",
    paddingTop: 6,
    marginTop: 4,
    borderTopWidth: 1,
    borderTopColor: "#18181b",
    fontWeight: 700,
    fontSize: 12,
  },
  notesSection: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: "#e4e4e7",
  },
  paymentSummary: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginTop: 20,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: "#e4e4e7",
  },
  paymentBlock: { alignItems: "center" },
  paymentValue: { fontSize: 12, fontWeight: 700, marginTop: 2 },
});

export function QuotationPdfDocument({ data }: { data: QuotationDocumentData }) {
  const { business, customer, quotation, items, paid } = data;
  const businessAddress = [business.address, business.city, business.state, business.pincode]
    .filter(Boolean)
    .join(", ");
  const outstanding = Math.max(quotation.total - paid, 0);

  return (
    <Document title={`Quotation ${quotation.quotationNumber}`}>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <View style={{ flexDirection: "row" }}>
            {business.logoUrl ? (
              // eslint-disable-next-line jsx-a11y/alt-text
              <Image src={business.logoUrl} style={styles.logo} />
            ) : null}
            <View>
              <Text style={styles.businessName}>{business.businessName}</Text>
              {businessAddress ? <Text style={styles.muted}>{businessAddress}</Text> : null}
              <Text style={styles.muted}>
                {business.phone}
                {business.email ? ` · ${business.email}` : ""}
              </Text>
              {business.gstin ? <Text style={styles.muted}>GSTIN: {business.gstin}</Text> : null}
            </View>
          </View>
          <View style={styles.right}>
            <Text style={styles.label}>Quotation</Text>
            <Text style={{ fontWeight: 700, fontSize: 12 }}>{quotation.quotationNumber}</Text>
            <Text style={styles.muted}>Date: {formatDate(quotation.createdAt)}</Text>
            <Text style={styles.muted}>Valid until: {formatDate(quotation.validUntil)}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.col}>
            <Text style={styles.label}>Customer</Text>
            <Text style={{ fontWeight: 700 }}>{customer.name}</Text>
            <Text style={styles.muted}>{customer.phone}</Text>
            {(customer.address || customer.city) && (
              <Text style={styles.muted}>
                {[customer.address, customer.city].filter(Boolean).join(", ")}
              </Text>
            )}
          </View>
          <View style={styles.col}>
            <Text style={styles.label}>Project</Text>
            <Text style={{ fontWeight: 700 }}>{quotation.title}</Text>
            {quotation.description ? (
              <Text style={styles.muted}>{quotation.description}</Text>
            ) : null}
          </View>
        </View>

        <View style={styles.table}>
          <View style={styles.tableHeaderRow}>
            <Text style={[styles.thName, styles.label]}>Item</Text>
            <Text style={[styles.thDesc, styles.label]}>Description</Text>
            <Text style={[styles.thQty, styles.label]}>Qty</Text>
            <Text style={[styles.thUnit, styles.label]}>Unit</Text>
            <Text style={[styles.thRate, styles.label]}>Rate</Text>
            <Text style={[styles.thAmount, styles.label]}>Amount</Text>
          </View>
          {items.map((item, index) => (
            <View style={styles.tableRow} key={index}>
              <Text style={styles.thName}>{item.name}</Text>
              <Text style={[styles.thDesc, styles.muted]}>{item.description}</Text>
              <Text style={styles.thQty}>{item.quantity}</Text>
              <Text style={styles.thUnit}>{item.unit}</Text>
              <Text style={styles.thRate}>{formatINR(item.rate)}</Text>
              <Text style={styles.thAmount}>{formatINR(item.amount)}</Text>
            </View>
          ))}
        </View>

        <View>
          <View style={styles.summaryRow}>
            <Text style={styles.muted}>Subtotal</Text>
            <Text>{formatINR(quotation.subtotal)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.muted}>Discount</Text>
            <Text>- {formatINR(quotation.discount)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.muted}>Tax ({Number(quotation.taxPercent)}%)</Text>
            <Text>{formatINR(quotation.tax)}</Text>
          </View>
          <View style={styles.summaryTotal}>
            <Text>Total</Text>
            <Text>{formatINR(quotation.total)}</Text>
          </View>
        </View>

        {(quotation.notes || quotation.termsAndConditions) && (
          <View style={styles.notesSection}>
            {quotation.notes ? (
              <View style={styles.col}>
                <Text style={styles.label}>Notes</Text>
                <Text style={styles.muted}>{quotation.notes}</Text>
              </View>
            ) : null}
            {quotation.termsAndConditions ? (
              <View style={styles.col}>
                <Text style={styles.label}>Terms &amp; conditions</Text>
                <Text style={styles.muted}>{quotation.termsAndConditions}</Text>
              </View>
            ) : null}
          </View>
        )}

        <View style={styles.paymentSummary}>
          <View style={styles.paymentBlock}>
            <Text style={styles.label}>Total</Text>
            <Text style={styles.paymentValue}>{formatINR(quotation.total)}</Text>
          </View>
          <View style={styles.paymentBlock}>
            <Text style={styles.label}>Paid</Text>
            <Text style={[styles.paymentValue, { color: "#059669" }]}>{formatINR(paid)}</Text>
          </View>
          <View style={styles.paymentBlock}>
            <Text style={styles.label}>Outstanding</Text>
            <Text style={[styles.paymentValue, { color: "#b45309" }]}>
              {formatINR(outstanding)}
            </Text>
          </View>
        </View>
      </Page>
    </Document>
  );
}
