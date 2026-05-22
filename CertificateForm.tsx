import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Loader2, ArrowRight } from "lucide-react";
import { CERTIFICATE_TYPES, GENDERS } from "@shared/constants";
import { gregorianToHijri, formatHijriDate } from "@shared/dateUtils";

export default function CertificateFormPage() {
  const { id } = useParams<{ id?: string }>();
  const [, setLocation] = useLocation();
  const isEditMode = !!id;

  // Fetch certificate if editing
  const { data: certificate, isLoading: isLoadingCert } = trpc.certificates.getById.useQuery(
    { id: parseInt(id || "0") },
    { enabled: isEditMode } as any
  );

  // Fetch amanaat and municipalities
  const { data: amanaat } = trpc.amanaat.list.useQuery({} as any);
  const { data: municipalities } = trpc.municipalities.list.useQuery({} as any);

  // Form state
  const [formData, setFormData] = useState({
    certificateNumber: certificate?.certificateNumber || "",
    annualCertificateNumber: certificate?.annualCertificateNumber || "",
    certificateType: (certificate?.certificateType as any) || "health_inspection",
    fullName: certificate?.fullName || "",
    idNumber: certificate?.idNumber || "",
    nationality: certificate?.nationality || "",
    gender: (certificate?.gender as any) || "male",
    profession: certificate?.profession || "",
    licenseNumber: certificate?.licenseNumber || "",
    facilityName: certificate?.facilityName || "",
    facilityNumber: certificate?.facilityNumber || "",
    amanahId: certificate?.amanahId || 0,
    municipalityId: certificate?.municipalityId || 0,
    issueDate: certificate?.issueDate ? new Date(certificate.issueDate).toISOString().split("T")[0] : "",
    expiryDate: certificate?.expiryDate ? new Date(certificate.expiryDate).toISOString().split("T")[0] : "",
    educationalProgramType: certificate?.educationalProgramType || "",
  });

  // Mutations
  const createMutation = trpc.certificates.create.useMutation({
    onSuccess: () => {
      toast.success("تم إنشاء الشهادة بنجاح");
      setLocation("/certificates");
    },
    onError: (error) => {
      toast.error(error.message || "حدث خطأ أثناء إنشاء الشهادة");
    },
  });

  const updateMutation = trpc.certificates.update.useMutation({
    onSuccess: () => {
      toast.success("تم تحديث الشهادة بنجاح");
      setLocation("/certificates");
    },
    onError: (error) => {
      toast.error(error.message || "حدث خطأ أثناء تحديث الشهادة");
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate required fields
    if (
      !formData.certificateNumber ||
      !formData.fullName ||
      !formData.idNumber ||
      !formData.profession ||
      !formData.licenseNumber ||
      !formData.facilityName ||
      !formData.facilityNumber ||
      !formData.issueDate ||
      !formData.expiryDate
    ) {
      toast.error("يرجى ملء جميع الحقول المطلوبة");
      return;
    }

    const issueDate = new Date(formData.issueDate);
    const expiryDate = new Date(formData.expiryDate);

    if (isEditMode && id) {
      updateMutation.mutate({
        id: parseInt(id),
        ...formData,
        amanahId: parseInt(formData.amanahId.toString()),
        municipalityId: parseInt(formData.municipalityId.toString()),
        issueDate,
        expiryDate,
        issueDateHijri: formatHijriDate(gregorianToHijri(issueDate)),
        expiryDateHijri: formatHijriDate(gregorianToHijri(expiryDate)),
      });
    } else {
      createMutation.mutate({
        ...formData,
        amanahId: parseInt(formData.amanahId.toString()),
        municipalityId: parseInt(formData.municipalityId.toString()),
        issueDate,
        expiryDate,
        issueDateHijri: formatHijriDate(gregorianToHijri(issueDate)),
        expiryDateHijri: formatHijriDate(gregorianToHijri(expiryDate)),
      });
    }
  };

  if (isLoadingCert) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-accent" />
      </div>
    );
  }

  const isLoading = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setLocation("/certificates")}
        >
          <ArrowRight className="w-4 h-4" />
        </Button>
        <h1 className="text-3xl font-bold">
          {isEditMode ? "تعديل الشهادة" : "إضافة شهادة جديدة"}
        </h1>
      </div>

      {/* Form */}
      <Card className="p-8">
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Basic Information */}
          <div>
            <h2 className="text-xl font-bold mb-4">المعلومات الأساسية</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>رقم الشهادة *</Label>
                <Input
                  value={formData.certificateNumber}
                  onChange={(e) =>
                    setFormData({ ...formData, certificateNumber: e.target.value })
                  }
                  placeholder="مثال: CERT-2026-001"
                />
              </div>
              <div>
                <Label>رقم الشهادة السنوية *</Label>
                <Input
                  value={formData.annualCertificateNumber}
                  onChange={(e) =>
                    setFormData({ ...formData, annualCertificateNumber: e.target.value })
                  }
                  placeholder="مثال: 2026-001"
                />
              </div>
              <div>
                <Label>نوع الشهادة *</Label>
                <Select
                  value={formData.certificateType}
                  onValueChange={(value) =>
                    setFormData({ ...formData, certificateType: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(CERTIFICATE_TYPES).map(([key, value]) => (
                      <SelectItem key={key} value={key}>
                        {value.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>الأمانة *</Label>
                <Select
                  value={formData.amanahId.toString()}
                  onValueChange={(value) =>
                    setFormData({ ...formData, amanahId: parseInt(value) })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="اختر الأمانة" />
                  </SelectTrigger>
                  <SelectContent>
                    {amanaat?.map((amanah: any) => (
                      <SelectItem key={amanah.id} value={amanah.id.toString()}>
                        {amanah.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>البلدية *</Label>
                <Select
                  value={formData.municipalityId.toString()}
                  onValueChange={(value) =>
                    setFormData({ ...formData, municipalityId: parseInt(value) })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="اختر البلدية" />
                  </SelectTrigger>
                  <SelectContent>
                    {municipalities?.map((municipality: any) => (
                      <SelectItem key={municipality.id} value={municipality.id.toString()}>
                        {municipality.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Personal Information */}
          <div>
            <h2 className="text-xl font-bold mb-4">المعلومات الشخصية</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>الاسم الكامل *</Label>
                <Input
                  value={formData.fullName}
                  onChange={(e) =>
                    setFormData({ ...formData, fullName: e.target.value })
                  }
                  placeholder="الاسم الكامل"
                />
              </div>
              <div>
                <Label>رقم الهوية *</Label>
                <Input
                  value={formData.idNumber}
                  onChange={(e) =>
                    setFormData({ ...formData, idNumber: e.target.value })
                  }
                  placeholder="رقم الهوية"
                />
              </div>
              <div>
                <Label>الجنسية</Label>
                <Input
                  value={formData.nationality}
                  onChange={(e) =>
                    setFormData({ ...formData, nationality: e.target.value })
                  }
                  placeholder="الجنسية"
                />
              </div>
              <div>
                <Label>الجنس *</Label>
                <Select
                  value={formData.gender}
                  onValueChange={(value) =>
                    setFormData({ ...formData, gender: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(GENDERS).map(([key, value]) => (
                      <SelectItem key={key} value={key}>
                        {value.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Professional Information */}
          <div>
            <h2 className="text-xl font-bold mb-4">المعلومات المهنية</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>المهنة *</Label>
                <Input
                  value={formData.profession}
                  onChange={(e) =>
                    setFormData({ ...formData, profession: e.target.value })
                  }
                  placeholder="المهنة"
                />
              </div>
              <div>
                <Label>رقم الرخصة *</Label>
                <Input
                  value={formData.licenseNumber}
                  onChange={(e) =>
                    setFormData({ ...formData, licenseNumber: e.target.value })
                  }
                  placeholder="رقم الرخصة"
                />
              </div>
              <div>
                <Label>اسم المنشأة *</Label>
                <Input
                  value={formData.facilityName}
                  onChange={(e) =>
                    setFormData({ ...formData, facilityName: e.target.value })
                  }
                  placeholder="اسم المنشأة"
                />
              </div>
              <div>
                <Label>رقم المنشأة *</Label>
                <Input
                  value={formData.facilityNumber}
                  onChange={(e) =>
                    setFormData({ ...formData, facilityNumber: e.target.value })
                  }
                  placeholder="رقم المنشأة"
                />
              </div>
            </div>
          </div>

          {/* Dates */}
          <div>
            <h2 className="text-xl font-bold mb-4">التواريخ</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>تاريخ الإصدار *</Label>
                <Input
                  type="date"
                  value={formData.issueDate}
                  onChange={(e) =>
                    setFormData({ ...formData, issueDate: e.target.value })
                  }
                />
              </div>
              <div>
                <Label>تاريخ الانتهاء *</Label>
                <Input
                  type="date"
                  value={formData.expiryDate}
                  onChange={(e) =>
                    setFormData({ ...formData, expiryDate: e.target.value })
                  }
                />
              </div>
            </div>
          </div>

          {/* Additional Information */}
          <div>
            <h2 className="text-xl font-bold mb-4">معلومات إضافية</h2>
            <div>
              <Label>نوع البرنامج التثقيفي</Label>
              <Textarea
                value={formData.educationalProgramType}
                onChange={(e) =>
                  setFormData({ ...formData, educationalProgramType: e.target.value })
                }
                placeholder="نوع البرنامج التثقيفي (اختياري)"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-4 pt-6 border-t">
            <Button
              type="submit"
              disabled={isLoading}
              className="gap-2"
            >
              {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
              {isEditMode ? "تحديث الشهادة" : "إنشاء الشهادة"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setLocation("/certificates")}
              disabled={isLoading}
            >
              إلغاء
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
