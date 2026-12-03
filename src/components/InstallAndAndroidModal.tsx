import React, {useState} from 'react';
import {CheckCircle2, Download, Smartphone, WifiOff} from 'lucide-react';
import {useOnlineStatus, usePWAInstall} from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{compact?: boolean}> = ({compact = false}) => {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="flex min-h-[40px] items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700 whitespace-nowrap shrink-0"
      >
        <Download className="h-4 w-4" />
        <span>{compact ? 'تثبيت' : 'تثبيت التطبيق'}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap shrink-0"
        >
          <Smartphone className="h-4 w-4 text-emerald-600" />
          <span>تثبيت على iOS</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
              <h3 className="text-base font-bold text-slate-950">التثبيت على iPhone / iPad</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                1. اضغط على زر <strong>المشاركة (Share)</strong> في شريط Safari.
                <br />
                2. اختر <strong>إضافة إلى الشاشة الرئيسية (Add to Home Screen)</strong>.
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-4 min-h-[44px] w-full rounded-xl bg-slate-900 py-2 text-xs font-semibold text-white hover:bg-slate-800"
              >
                إغلاق
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="fixed bottom-20 left-4 z-50 flex items-center gap-2 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white shadow-lg lg:bottom-5">
      <WifiOff className="h-4 w-4 shrink-0" />
      <span>وضع عدم الاتصال — الدروس وتقدّمك متاحة بالكامل</span>
    </div>
  );
};

export const AndroidPackagingPanel: React.FC = () => {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();

  return (
    <div className="space-y-4">
      {/* PWA Install Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-950">التثبيت المباشر على الهاتف (PWA)</h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              يعمل التطبيق دون إنترنت بالكامل لجميع الدروس الـ 67 ويحفظ نقاطك وتقدّمك محلياً على جهازك.
            </p>
          </div>
          {isInstalled ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
              <CheckCircle2 className="h-4 w-4" />
              مثبت كتطبيق مستقل
            </span>
          ) : isInstallable ? (
            <button
              type="button"
              onClick={install}
              className="flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              <Download className="h-4 w-4" />
              تثبيت الآن على الشاشة الرئيسية
            </button>
          ) : isIOS ? (
            <PWAInstallButton />
          ) : (
            <div className="text-xs font-medium text-slate-600">
              افتح قائمة المتصفح (⋮) واختر <strong>تثبيت التطبيق / Add to Home Screen</strong>.
            </div>
          )}
        </div>
      </div>

      {/* Capacitor APK Export Guide */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <h3 className="text-base font-bold text-slate-950">تصدير حزمة أندرويد (Android APK via Capacitor)</h3>
        <p className="mt-1 text-xs leading-relaxed text-slate-600">
          تم إعداد ملف <code className="ltr-code">capacitor.config.ts</code> بمعرّف الحزمة{' '}
          <code className="ltr-code">com.masarpro.microlearn</code> وتضمين حزم Capacitor في المشروع. لبناء ملف{' '}
          <code className="ltr-code">.apk</code> على جهازك بعد تنزيل المشروع:
        </p>

        <pre className="ltr-code mt-3 overflow-x-auto rounded-xl border border-slate-800 bg-slate-900 p-4 text-xs leading-relaxed text-emerald-200">
{`npm install
npm run build
npx cap add android
npm run android:sync
cd android && ./gradlew assembleDebug`}
        </pre>

        <p className="mt-3 text-xs text-slate-500">
          سيتم إنشاء ملف APK الجاهز للتثبيت في المسار:{' '}
          <code className="ltr-code">android/app/build/outputs/apk/debug/app-debug.apk</code>
        </p>
      </div>
    </div>
  );
};
