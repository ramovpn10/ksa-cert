import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getLoginUrl } from "@/const";
import { useLocation } from "wouter";
import { FileText, Shield, QrCode, BarChart3 } from "lucide-react";

export default function Home() {
  const { isAuthenticated, loading } = useAuth();
  const [, setLocation] = useLocation();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent mx-auto mb-4"></div>
          <p>جاري التحميل...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b border-border">
        <div className="container flex items-center justify-between h-16">
          <div className="text-2xl font-bold text-accent">نظام الشهادات الصحية</div>
          <div className="flex gap-4">
            {isAuthenticated ? (
              <Button onClick={() => setLocation("/dashboard")} variant="default">
                لوحة التحكم
              </Button>
            ) : (
              <a href={getLoginUrl()}>
                <Button variant="default">تسجيل الدخول</Button>
              </a>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="container py-20">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold mb-4 text-foreground">
            نظام إدارة الشهادات الصحية
          </h1>
          <p className="text-xl text-muted-foreground mb-8">
            منصة آمنة وموثوقة لإدارة وإصدار الشهادات الصحية مع نظام التحقق عبر رموز QR
          </p>
          {!isAuthenticated && (
            <a href={getLoginUrl()}>
              <Button size="lg" className="text-lg px-8 py-6">
                ابدأ الآن
              </Button>
            </a>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-white py-20">
        <div className="container">
          <h2 className="text-4xl font-bold text-center mb-12">المميزات الرئيسية</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Feature 1 */}
            <Card className="p-6 hover:shadow-lg transition-shadow">
              <div className="flex justify-center mb-4">
                <div className="bg-blue-100 p-4 rounded-lg">
                  <FileText className="w-8 h-8 text-blue-600" />
                </div>
              </div>
              <h3 className="text-xl font-bold text-center mb-2">إدارة الشهادات</h3>
              <p className="text-muted-foreground text-center">
                إنشاء وتعديل وحذف الشهادات الصحية بسهولة مع دعم أنواع متعددة
              </p>
            </Card>

            {/* Feature 2 */}
            <Card className="p-6 hover:shadow-lg transition-shadow">
              <div className="flex justify-center mb-4">
                <div className="bg-green-100 p-4 rounded-lg">
                  <QrCode className="w-8 h-8 text-green-600" />
                </div>
              </div>
              <h3 className="text-xl font-bold text-center mb-2">رموز QR</h3>
              <p className="text-muted-foreground text-center">
                توليد رموز QR فريدة لكل شهادة للتحقق السريع والآمن
              </p>
            </Card>

            {/* Feature 3 */}
            <Card className="p-6 hover:shadow-lg transition-shadow">
              <div className="flex justify-center mb-4">
                <div className="bg-purple-100 p-4 rounded-lg">
                  <Shield className="w-8 h-8 text-purple-600" />
                </div>
              </div>
              <h3 className="text-xl font-bold text-center mb-2">أمان عالي</h3>
              <p className="text-muted-foreground text-center">
                نظام مصادقة قوي مع التحكم في الأدوار والصلاحيات
              </p>
            </Card>

            {/* Feature 4 */}
            <Card className="p-6 hover:shadow-lg transition-shadow">
              <div className="flex justify-center mb-4">
                <div className="bg-orange-100 p-4 rounded-lg">
                  <BarChart3 className="w-8 h-8 text-orange-600" />
                </div>
              </div>
              <h3 className="text-xl font-bold text-center mb-2">تقارير وتحليلات</h3>
              <p className="text-muted-foreground text-center">
                بحث متقدم وتصفية وتصدير البيانات إلى Excel و CSV
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Capabilities Section */}
      <section className="py-20">
        <div className="container">
          <h2 className="text-4xl font-bold text-center mb-12">الإمكانيات</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <div className="flex gap-4">
                <div className="flex-shrink-0">
                  <div className="flex items-center justify-center h-12 w-12 rounded-md bg-accent text-white">
                    ✓
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-bold">أنواع شهادات متعددة</h3>
                  <p className="text-muted-foreground">دعم 4 أنواع من الشهادات الصحية</p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-shrink-0">
                  <div className="flex items-center justify-center h-12 w-12 rounded-md bg-accent text-white">
                    ✓
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-bold">التقويم الهجري والميلادي</h3>
                  <p className="text-muted-foreground">دعم كامل للتقويمين الهجري والميلادي</p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-shrink-0">
                  <div className="flex items-center justify-center h-12 w-12 rounded-md bg-accent text-white">
                    ✓
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-bold">تحميل الصور</h3>
                  <p className="text-muted-foreground">تحميل آمن وقابل للتوسع للصور الشخصية</p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex gap-4">
                <div className="flex-shrink-0">
                  <div className="flex items-center justify-center h-12 w-12 rounded-md bg-accent text-white">
                    ✓
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-bold">البحث والتصفية</h3>
                  <p className="text-muted-foreground">بحث متقدم حسب معايير متعددة</p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-shrink-0">
                  <div className="flex items-center justify-center h-12 w-12 rounded-md bg-accent text-white">
                    ✓
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-bold">إدارة الأمانات والبلديات</h3>
                  <p className="text-muted-foreground">إدارة كاملة للأمانات والبلديات</p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-shrink-0">
                  <div className="flex items-center justify-center h-12 w-12 rounded-md bg-accent text-white">
                    ✓
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-bold">واجهة عربية كاملة</h3>
                  <p className="text-muted-foreground">واجهة مستخدم عربية 100% مع دعم RTL</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="container text-center">
          <p className="mb-2">© 2026 نظام إدارة الشهادات الصحية</p>
          <p className="text-gray-400">جميع الحقوق محفوظة</p>
        </div>
      </footer>
    </div>
  );
}
