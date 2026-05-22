import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Plus, Eye, Edit, Trash2, Download } from "lucide-react";
import { useLocation } from "wouter";
import { CERTIFICATE_TYPES, CERTIFICATE_STATUS } from "@shared/constants";
import { formatGregorianDateArabic } from "@shared/dateUtils";

export default function CertificatesPage() {
  const [, setLocation] = useLocation();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<string>("");
  const [certificateType, setCertificateType] = useState<string>("");
  const [page, setPage] = useState(0);

  const { data: result, isLoading } = trpc.certificates.search.useQuery({
    search: search || undefined,
    status: status || undefined,
    certificateType: certificateType || undefined,
    limit: 20,
    offset: page * 20,
  });

  const deleteMutation = trpc.certificates.delete.useMutation({
    onSuccess: () => {
      // Invalidate and refetch
      trpc.useUtils().certificates.search.invalidate();
    },
  });

  const handleDelete = (id: number) => {
    if (confirm("هل أنت متأكد من حذف هذه الشهادة؟")) {
      deleteMutation.mutate({ id });
    }
  };

  const totalPages = result ? Math.ceil(result.total / 20) : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">الشهادات الصحية</h1>
        <Button onClick={() => setLocation("/certificates/new")} className="gap-2">
          <Plus className="w-4 h-4" />
          إضافة شهادة جديدة
        </Button>
      </div>

      {/* Filters */}
      <Card className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Input
            placeholder="بحث حسب الاسم أو رقم الهوية..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(0);
            }}
          />

          <Select value={status} onValueChange={(value) => {
            setStatus(value);
            setPage(0);
          }}>
            <SelectTrigger>
              <SelectValue placeholder="الحالة" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">الكل</SelectItem>
              {Object.entries(CERTIFICATE_STATUS).map(([key, value]) => (
                <SelectItem key={key} value={key}>
                  {value.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={certificateType} onValueChange={(value) => {
            setCertificateType(value);
            setPage(0);
          }}>
            <SelectTrigger>
              <SelectValue placeholder="نوع الشهادة" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">الكل</SelectItem>
              {Object.entries(CERTIFICATE_TYPES).map(([key, value]) => (
                <SelectItem key={key} value={key}>
                  {value.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button variant="outline" onClick={() => {
            // Export to CSV
            alert("سيتم تطبيق التصدير قريباً");
          }} className="gap-2">
            <Download className="w-4 h-4" />
            تصدير
          </Button>
        </div>
      </Card>

      {/* Table */}
      <Card className="overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center p-8">
            <Loader2 className="w-8 h-8 animate-spin text-accent" />
          </div>
        ) : result && result.data.length > 0 ? (
          <>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>الاسم</TableHead>
                    <TableHead>رقم الهوية</TableHead>
                    <TableHead>رقم الشهادة</TableHead>
                    <TableHead>النوع</TableHead>
                    <TableHead>الحالة</TableHead>
                    <TableHead>تاريخ الإصدار</TableHead>
                    <TableHead>الإجراءات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {result.data.map((certificate) => {
                    const certType = CERTIFICATE_TYPES[certificate.certificateType as keyof typeof CERTIFICATE_TYPES];
                    const certStatus = CERTIFICATE_STATUS[certificate.status as keyof typeof CERTIFICATE_STATUS];
                    const issueDate = new Date(certificate.issueDate);

                    return (
                      <TableRow key={certificate.id}>
                        <TableCell className="font-medium">{certificate.fullName}</TableCell>
                        <TableCell>{certificate.idNumber}</TableCell>
                        <TableCell>{certificate.certificateNumber}</TableCell>
                        <TableCell>{certType?.label}</TableCell>
                        <TableCell>
                          <Badge className={certStatus?.color}>{certStatus?.label}</Badge>
                        </TableCell>
                        <TableCell>
                          {formatGregorianDateArabic({
                            year: issueDate.getFullYear(),
                            month: issueDate.getMonth() + 1,
                            day: issueDate.getDate(),
                          })}
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setLocation(`/certificates/${certificate.id}`)}
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setLocation(`/certificates/${certificate.id}/edit`)}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleDelete(certificate.id)}
                              disabled={deleteMutation.isPending}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>

            {/* Pagination */}
            <div className="flex justify-between items-center p-4 border-t">
              <div className="text-sm text-muted-foreground">
                إجمالي: {result.total} شهادة
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => setPage(Math.max(0, page - 1))}
                  disabled={page === 0}
                >
                  السابق
                </Button>
                <span className="px-4 py-2">
                  {page + 1} / {totalPages}
                </span>
                <Button
                  variant="outline"
                  onClick={() => setPage(Math.min(totalPages - 1, page + 1))}
                  disabled={page >= totalPages - 1}
                >
                  التالي
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex items-center justify-center p-8">
            <p className="text-muted-foreground">لا توجد شهادات</p>
          </div>
        )}
      </Card>
    </div>
  );
}
