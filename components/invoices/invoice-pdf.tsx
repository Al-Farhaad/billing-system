"use client";

import { Document, Page, PDFDownloadLink, StyleSheet, Text, View } from "@react-pdf/renderer";

const styles = StyleSheet.create({
  page: { padding: 32, fontSize: 11, color: "#0f172a" },
  header: { backgroundColor: "#2563eb", padding: 20, borderRadius: 16, color: "#ffffff", marginBottom: 24 },
  row: { flexDirection: "row", justifyContent: "space-between", gap: 16 },
  infoBox: { flex: 1, borderWidth: 1, borderColor: "#e2e8f0", borderRadius: 12, padding: 14 },
  tableHeader: { flexDirection: "row", backgroundColor: "#eff6ff", padding: 10, marginTop: 20 },
  tableRow: { flexDirection: "row", padding: 10, borderBottomWidth: 1, borderBottomColor: "#e2e8f0" },
});

export function InvoicePdfDocument({
  business,
  invoice,
  shopkeeper,
  items,
}: {
  business: { name: string; address: string | null; phone: string | null; email: string | null; tax_id: string | null; tagline: string | null };
  invoice: { invoice_number: string; invoice_date: string; due_date: string | null; subtotal: string; discount_amount: string; tax_amount: string; total_amount: string; amount_paid: string; amount_remaining: string; notes: string | null; status: string };
  shopkeeper: { name: string; shop_name: string | null; address: string | null; phone: string | null } | null;
  items: { product_name: string; product_unit: string; quantity: string; unit_price: string; total_price: string }[];
}) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text style={{ fontSize: 20, fontWeight: 700 }}>{business.name}</Text>
          <Text>{business.address ?? ""}</Text>
          <Text>{business.phone ?? ""} {business.email ?? ""}</Text>
          <Text>{business.tax_id ?? ""}</Text>
        </View>
        <View style={styles.row}>
          <View style={styles.infoBox}>
            <Text style={{ fontWeight: 700, marginBottom: 8 }}>BILL TO</Text>
            <Text>{shopkeeper?.name ?? ""}</Text>
            <Text>{shopkeeper?.shop_name ?? ""}</Text>
            <Text>{shopkeeper?.address ?? ""}</Text>
            <Text>{shopkeeper?.phone ?? ""}</Text>
          </View>
          <View style={styles.infoBox}>
            <Text style={{ fontWeight: 700, marginBottom: 8 }}>INVOICE</Text>
            <Text>#{invoice.invoice_number}</Text>
            <Text>Date: {invoice.invoice_date}</Text>
            <Text>Due: {invoice.due_date ?? "—"}</Text>
            <Text>Status: {invoice.status}</Text>
          </View>
        </View>
        <View style={styles.tableHeader}>
          <Text style={{ width: "8%" }}>#</Text>
          <Text style={{ width: "40%" }}>Description</Text>
          <Text style={{ width: "14%" }}>Qty</Text>
          <Text style={{ width: "18%" }}>Unit Price</Text>
          <Text style={{ width: "20%" }}>Amount</Text>
        </View>
        {items.map((item, index) => (
          <View key={`${item.product_name}-${index}`} style={styles.tableRow}>
            <Text style={{ width: "8%" }}>{index + 1}</Text>
            <Text style={{ width: "40%" }}>{item.product_name} {item.product_unit}</Text>
            <Text style={{ width: "14%" }}>{item.quantity}</Text>
            <Text style={{ width: "18%" }}>{item.unit_price}</Text>
            <Text style={{ width: "20%" }}>{item.total_price}</Text>
          </View>
        ))}
        <View style={{ alignItems: "flex-end", marginTop: 20 }}>
          <Text>Subtotal: ₹{invoice.subtotal}</Text>
          <Text style={{ color: "#dc2626" }}>Discount: ₹{invoice.discount_amount}</Text>
          <Text>Tax: ₹{invoice.tax_amount}</Text>
          <Text style={{ fontSize: 16, fontWeight: 700, marginTop: 8 }}>TOTAL: ₹{invoice.total_amount}</Text>
          <Text style={{ color: "#16a34a" }}>Amount Paid: ₹{invoice.amount_paid}</Text>
          <Text style={{ color: "#dc2626", fontWeight: 700 }}>BALANCE DUE: ₹{invoice.amount_remaining}</Text>
        </View>
        <View style={{ marginTop: 24 }}>
          <Text>{invoice.notes ?? ""}</Text>
          <Text style={{ marginTop: 12 }}>Thank you for your business.</Text>
          <Text>{business.tagline ?? ""}</Text>
        </View>
      </Page>
    </Document>
  );
}

export function InvoicePdfDownloadButton(props: Parameters<typeof InvoicePdfDocument>[0]) {
  return (
    <PDFDownloadLink
      document={<InvoicePdfDocument {...props} />}
      fileName={`${props.invoice.invoice_number}-${(props.shopkeeper?.name ?? "shopkeeper").replaceAll(" ", "-")}.pdf`}
      className="inline-flex h-11 items-center justify-center rounded-2xl border border-border bg-white px-4 py-2.5 text-sm font-medium text-slate-700"
    >
      {({ loading }) => loading ? "Generating PDF..." : "Download PDF"}
    </PDFDownloadLink>
  );
}
