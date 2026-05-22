import { useParams } from "wouter";
import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatGregorianDateArabic, formatHijriDateArabic, gregorianToHijri } from "@shared/dateUtils";
import { CERTIFICATE_TYPES, CERTIFICATE_STATUS, GENDERS } from "@shared/constants";
import { Loader2 } from "lucide-react";

export default function PublicCertificatePage() {
  const { certificateNumber } = useParams<{ certificateNumber: string }>();

  const { data: certificate, isLoading, error } = trpc.certificates.getByNumber.useQuery(
    { certificateNumber: certificateNumber || "" },
    { enabled: !!certificateNumber }
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4 text-accent" />
          <p>جاري تحميل الشهادة...</p>
        </div>
      </div>
    );
  }

  if (error || !certificate) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="p-8 text-center max-w-md">
          <h1 className="text-2xl font-bold mb-4 text-red-600">الشهادة غير موجودة</h1>
          <p className="text-muted-foreground">
            عذراً، الشهادة التي تبحث عنها غير موجودة أو قد تم حذفها.
          </p>
        </Card>
      </div>
    );
  }

  const certificateType = CERTIFICATE_TYPES[certificate.certificateType as keyof typeof CERTIFICATE_TYPES];
  const status = CERTIFICATE_STATUS[certificate.status as keyof typeof CERTIFICATE_STATUS];
  const gender = GENDERS[certificate.gender as keyof typeof GENDERS];

  const gregorianDate = new Date(certificate.issueDate);
  const hijriDate = gregorianToHijri(gregorianDate);

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white py-8">
      <div className="container max-w-4xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-2">شهادة صحية</h1>
          <p className="text-muted-foreground">عرض عام للشهادة</p>
        </div>

        {/* Certificate Card */}
        <Card className="p-8 shadow-lg">
          {/* Certificate Header */}
          <div className="border-b-2 border-dashed border-border pb-6 mb-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="text-2xl font-bold">{certificateType?.label}</h2>
                <p className="text-sm text-muted-foreground">رقم الشهادة: {certificate.certificateNumber}</p>
              </div>
              <Badge className={status?.color}>{status?.label}</Badge>
            </div>
          </div>

          {/* Photo and Basic Info */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            {/* Photo */}
            <div className="flex justify-center">
              {certificate.photoUrl ? (
                <img
                  src={certificate.photoUrl}
                  alt="الصورة الشخصية"
                  className="w-48 h-64 object-cover rounded-lg border-2 border-border"
                />
              ) : (
                <div className="w-48 h-64 bg-muted rounded-lg flex items-center justify-center">
                  <span className="text-muted-foreground">لا توجد صورة</span>
                </div>
              )}
            </div>

            {/* Basic Information */}
            <div className="md:col-span-2 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">الاسم الكامل</p>
                  <p className="font-bold text-lg">{certificate.fullName}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">رقم الهوية</p>
                  <p className="font-bold text-lg">{certificate.idNumber}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">الجنسية</p>
                  <p className="font-bold">{certificate.nationality}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">الجنس</p>
                  <p className="font-bold">{gender?.label}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Professional Information */}
          <div className="bg-blue-50 p-6 rounded-lg mb-6">
            <h3 className="text-lg font-bold mb-4">المعلومات المهنية</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">المهنة</p>
                <p className="font-bold">{certificate.profession}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">رقم الرخصة</p>
                <p className="font-bold">{certificate.licenseNumber}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">اسم المنشأة</p>
                <p className="font-bold">{certificate.facilityName}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">رقم المنشأة</p>
                <p className="font-bold">{certificate.facilityNumber}</p>
              </div>
            </div>
          </div>

          {/* Dates Information */}
          <div className="bg-green-50 p-6 rounded-lg mb-6">
            <h3 className="text-lg font-bold mb-4">التواريخ</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <p className="text-sm text-muted-foreground mb-2">تاريخ الإصدار</p>
                <div className="space-y-1">
                  <p className="font-bold">
                    {formatGregorianDateArabic({
                      year: new Date(certificate.issueDate).getFullYear(),
                      month: new Date(certificate.issueDate).getMonth() + 1,
                      day: new Date(certificate.issueDate).getDate(),
                    })}
                  </p>
                  {certificate.issueDateHijri && (
                    <p className="text-sm text-muted-foreground">{certificate.issueDateHijri} هـ</p>
                  )}
                </div>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-2">تاريخ الانتهاء</p>
                <div className="space-y-1">
                  <p className="font-bold">
                    {formatGregorianDateArabic({
                      year: new Date(certificate.expiryDate).getFullYear(),
                      month: new Date(certificate.expiryDate).getMonth() + 1,
                      day: new Date(certificate.expiryDate).getDate(),
                    })}
                  </p>
                  {certificate.expiryDateHijri && (
                    <p className="text-sm text-muted-foreground">{certificate.expiryDateHijri} هـ</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Administrative Information */}
          <div className="bg-purple-50 p-6 rounded-lg">
            <h3 className="text-lg font-bold mb-4">المعلومات الإدارية</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">رقم الشهادة السنوية</p>
                <p className="font-bold">{certificate.annualCertificateNumber}</p>
              </div>
              {certificate.educationalProgramType && (
                <div>
                  <p className="text-sm text-muted-foreground">نوع البرنامج التثقيفي</p>
                  <p className="font-bold">{certificate.educationalProgramType}</p>
                </div>
              )}
            </div>
          </div>

          {/* QR Code */}
          {certificate.qrCode && (
            <div className="mt-8 pt-8 border-t-2 border-dashed border-border">
              <h3 className="text-lg font-bold mb-4 text-center">رمز QR</h3>
              <div className="flex justify-center">
                <div dangerouslySetInnerHTML={{ __html: certificate.qrCode }} />
              </div>
            </div>
          )}
        </Card>

        {/* Footer */}
        <div className="text-center mt-8 text-sm text-muted-foreground">
          <p>تم إصدار هذه الشهادة من قبل نظام إدارة الشهادات الصحية</p>
          <p>© 2026 جميع الحقوق محفوظة</p>
        </div>
      </div>
    </div>
  );
}
