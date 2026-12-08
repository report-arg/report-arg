'use client';

import Image from 'next/image';
import Link from 'next/link';
import { motion, MotionConfig } from 'motion/react';

const EASE = [0.22, 1, 0.36, 1];

export default function AuthSplitLayout({
  title,
  description,
  mobileSubtitle,
  children,
  formClassName = 'login-form',
}) {
  return (
    <MotionConfig reducedMotion="user">
      <div className="login-container" suppressHydrationWarning>

        {/* Panel izquierdo */}
        <div className="login-left">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE }}
          >
            <Link href="/" aria-label="ReportARG, volver al inicio" className="inline-flex items-center">
              <Image
                src="/logo.png"
                alt="ReportARG"
                className="login-logo-img"
                width={1920}
                height={1080}
                style={{ width: 'auto' }}
                loading="eager"
                unoptimized
              />
            </Link>
          </motion.div>

          <motion.div
            className="login-left-content"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE, delay: 0.08 }}
          >
            <h1 className="login-title">{title}</h1>
            <p className="login-description">{description}</p>
          </motion.div>
        </div>

        {/* Panel derecho — formulario */}
        <div className="login-right">
          <motion.div
            className={formClassName}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE, delay: 0.12 }}
          >
            <div className="login-logo-mobile">
              <Link href="/" aria-label="ReportARG, volver al inicio" className="inline-flex items-center">
                <Image
                  src="/logo.png"
                  alt="ReportARG"
                  className="login-logo-mobile-img"
                  width={1920}
                  height={1080}
                  style={{ width: 'auto' }}
                  loading="eager"
                  unoptimized
                />
              </Link>
              {mobileSubtitle && (
                <p className="login-logo-mobile-subtitle">{mobileSubtitle}</p>
              )}
            </div>
            {children}
          </motion.div>
        </div>

      </div>
    </MotionConfig>
  );
}
