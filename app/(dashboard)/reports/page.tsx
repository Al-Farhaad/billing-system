import { Breadcrumb } from "@/components/layout/breadcrumb";
import { DuesReport } from "@/components/reports/dues-report";
import { SalesReport } from "@/components/reports/sales-report";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CurrencyDisplay } from "@/components/shared/currency-display";
import { getReportsData } from "@/lib/data";

export default async function ReportsPage() {
  const data = await getReportsData();

  return (
    <div className="space-y-6">
      <PageHeader title="Reports" description="Review billing performance, dues, and product revenue." breadcrumb={<Breadcrumb items={[{ label: "Dashboard", href: "/dashboard" }, { label: "Reports" }]} />} />
      <Tabs defaultValue="sales">
        <TabsList>
          <TabsTrigger value="sales">Sales Report</TabsTrigger>
          <TabsTrigger value="product">Product Report</TabsTrigger>
          <TabsTrigger value="dues">Dues Report</TabsTrigger>
          <TabsTrigger value="category">Category Report</TabsTrigger>
        </TabsList>
        <TabsContent value="sales"><SalesReport chartData={data.salesTrend} rows={data.shopkeeperRows} /></TabsContent>
        <TabsContent value="product">
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader><TableRow><TableHead>Product</TableHead><TableHead>Category</TableHead><TableHead>Brand</TableHead><TableHead>Total Qty Sold</TableHead><TableHead>Total Revenue</TableHead></TableRow></TableHeader>
                <TableBody>
                  {data.productRows.map((row) => (
                    <TableRow key={`${row.product_name}-${row.brand_name}`}>
                      <TableCell>{row.product_name}</TableCell>
                      <TableCell>{row.category_name}</TableCell>
                      <TableCell>{row.brand_name}</TableCell>
                      <TableCell>{row.quantity_sold}</TableCell>
                      <TableCell><CurrencyDisplay value={row.revenue} /></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="dues"><DuesReport rows={data.duesRows} /></TabsContent>
        <TabsContent value="category">
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader><TableRow><TableHead>Category</TableHead><TableHead>Total Qty</TableHead><TableHead>Total Revenue</TableHead></TableRow></TableHeader>
                <TableBody>
                  {data.categoryRows.map((row) => (
                    <TableRow key={row.category_name}>
                      <TableCell>{row.category_name}</TableCell>
                      <TableCell>{row.total_quantity}</TableCell>
                      <TableCell><CurrencyDisplay value={row.total_revenue} /></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
