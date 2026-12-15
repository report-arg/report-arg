import Image from 'next/image';
import Link from 'next/link';

export default function AuthSplitLayout({
  title,
  description,
  mobileSubtitle,
  children,
  formClassName = 'login-form',
}) {
  return (
    <div className="login-container" suppressHydrationWarning>

      {/* Panel izquierdo: visible desde el primer paint sin esperar hidratación JS */}
      <div className="login-left">
        <div>
          <Link href="/" aria-label="ReportARG, volver al inicio" className="inline-flex items-center">
            <Image
              src="/logo.png"
              alt="ReportARG"
              className="login-logo-img"
              width={1920}
              height={1080}
              sizes="150px"
              style={{ width: 'auto' }}
              priority
            />
          </Link>
        </div>

        <div className="login-left-content">
          <h1 className="login-title">{title}</h1>
          <p className="login-description">{description}</p>
        </div>
      </div>

      {/* Panel derecho — formulario */}
      <div className="login-right">
        <div className={`${formClassName} animate-in fade-in duration-300`}>
          <div className="login-logo-mobile">
            <Link href="/" aria-label="ReportARG, volver al inicio" className="inline-flex items-center">
              <Image
                src="/logo.png"
                alt="ReportARG"
                className="login-logo-mobile-img"
                width={1920}
                height={1080}
                sizes="150px"
                style={{ width: 'auto' }}
                loading="eager"
              />
            </Link>
            {mobileSubtitle && (
              <p className="login-logo-mobile-subtitle">{mobileSubtitle}</p>
            )}
          </div>
          {children}
        </div>
      </div>

    </div>
  );
}
