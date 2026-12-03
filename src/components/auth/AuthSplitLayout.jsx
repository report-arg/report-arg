'use client';

import Image from 'next/image';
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
        <div className="login-left" aria-hidden="true">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE }}
          >
            <Image src="/logo.png" alt="" className="login-logo-img" width={250} height={60} unoptimized />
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
              <Image src="/logo.png" alt="ReportARG" className="login-logo-mobile-img" width={180} height={40} unoptimized />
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
