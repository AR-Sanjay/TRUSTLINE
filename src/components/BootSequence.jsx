
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  Fingerprint,
  Network,
  ShieldCheck,
  Zap,
} from 'lucide-react';

const BOOT_STAGES = [
  { label: 'INITIALIZING VISUAL SYSTEM', icon: Activity },
  { label: 'MOUNTING EVIDENCE NETWORK', icon: Network },
  { label: 'LOADING ENTITY TOPOLOGY', icon: Fingerprint },
  { label: 'PREPARING RISK INTERFACE', icon: ShieldCheck },
  { label: 'SYNCHRONIZING TELEMETRY', icon: Zap },
];

export default function BootSequence({ onComplete }) {
  const [phase, setPhase] = useState('boot');
  const [progress, setProgress] = useState(0);
  const [stageIndex, setStageIndex] = useState(0);

  useEffect(() => {
    if (phase !== 'boot') return undefined;

    const startedAt = Date.now();
    const duration = 2600;

    const interval = window.setInterval(() => {
      const elapsed = Date.now() - startedAt;
      const nextProgress = Math.min(
        100,
        Math.round((elapsed / duration) * 100)
      );

      setProgress(nextProgress);
      setStageIndex(
        Math.min(
          BOOT_STAGES.length - 1,
          Math.floor((nextProgress / 100) * BOOT_STAGES.length)
        )
      );

      if (nextProgress >= 100) {
        window.clearInterval(interval);
        setPhase('welcome');
      }
    }, 40);

    return () => window.clearInterval(interval);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'welcome') return undefined;

    const timeout = window.setTimeout(() => {
      setPhase('exit');
    }, 2400);

    return () => window.clearTimeout(timeout);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'exit') return undefined;

    const timeout = window.setTimeout(() => {
      onComplete?.();
    }, 750);

    return () => window.clearTimeout(timeout);
  }, [phase, onComplete]);

  const CurrentIcon = BOOT_STAGES[stageIndex].icon;

  return (
    <AnimatePresence>
      {phase !== 'exit' && (
        <motion.div
          key="trustline-boot-sequence"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.75 }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 99999,
            backgroundColor: '#000000',
            color: '#FFFFFF',
            overflow: 'hidden',
          }}
        >
          {phase === 'boot' ? (
            <motion.section
              key="boot-screen"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '24px',
                backgroundColor: '#000000',
                color: '#FF0000',
                fontFamily: 'monospace',
              }}
            >
              <div
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  inset: 0,
                  pointerEvents: 'none',
                  backgroundImage:
                    'linear-gradient(rgba(255,0,0,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(255,0,0,0.07) 1px, transparent 1px)',
                  backgroundSize: '42px 42px',
                  maskImage:
                    'radial-gradient(ellipse at center, black 10%, transparent 78%)',
                }}
              />

              <div
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  width: '360px',
                  height: '360px',
                  borderRadius: '50%',
                  background:
                    'radial-gradient(circle, rgba(255,0,0,0.12), transparent 70%)',
                  filter: 'blur(25px)',
                }}
              />

              <div
                style={{
                  position: 'relative',
                  width: '100%',
                  maxWidth: '620px',
                }}
              >
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6 }}
                  style={{ textAlign: 'center', marginBottom: '52px' }}
                >
                  <div
                    style={{
                      fontSize: 'clamp(38px, 8vw, 66px)',
                      fontWeight: 900,
                      letterSpacing: '-0.065em',
                      lineHeight: 1,
                      fontFamily: 'Arial, sans-serif',
                    }}
                  >
                    <span style={{ color: '#FF0000' }}>TRUST</span>
                    <span style={{ color: '#FF0000' }}>LINE</span>
                  </div>

                  <div
                    style={{
                      marginTop: '15px',
                      fontSize: '10px',
                      letterSpacing: '0.34em',
                      color: '#FF0000',
                    }}
                  >
                    THE EVIDENCE INTELLIGENCE LAYER
                  </div>
                </motion.div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    marginBottom: '18px',
                    color: '#FF0000',
                  }}
                >
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{
                      duration: 3,
                      repeat: Infinity,
                      ease: 'linear',
                    }}
                    style={{ display: 'flex' }}
                  >
                    <CurrentIcon size={17} strokeWidth={1.8} />
                  </motion.div>

                  <span
                    style={{
                      fontSize: '11px',
                      fontWeight: 700,
                      letterSpacing: '0.12em',
                    }}
                  >
                    {BOOT_STAGES[stageIndex].label}
                  </span>

                  <span
                    style={{
                      marginLeft: 'auto',
                      fontSize: '11px',
                      color: '#FF0000',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {String(progress).padStart(3, '0')}%
                  </span>
                </div>

                <div
                  style={{
                    height: '2px',
                    width: '100%',
                    backgroundColor: '#260000',
                    overflow: 'hidden',
                  }}
                >
                  <motion.div
                    style={{
                      height: '100%',
                      width: `${progress}%`,
                      backgroundColor: '#FF0000',
                      boxShadow: '0 0 14px rgba(255,0,0,0.9)',
                    }}
                  />
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginTop: '13px',
                    fontSize: '9px',
                    letterSpacing: '0.12em',
                    color: '#FF0000',
                  }}
                >
                  <span>SECURE INITIALIZATION</span>
                  <span>SYS://TRUSTLINE</span>
                </div>

                <div
                  style={{
                    display: 'flex',
                    gap: '6px',
                    justifyContent: 'center',
                    marginTop: '54px',
                  }}
                >
                  {BOOT_STAGES.map((stage, index) => (
                    <motion.div
                      key={stage.label}
                      animate={{
                        backgroundColor:
                          index <= stageIndex ? '#FF0000' : '#260000',
                      }}
                      transition={{ duration: 0.2 }}
                      style={{ width: '27px', height: '2px' }}
                    />
                  ))}
                </div>
              </div>

              <motion.div
                aria-hidden="true"
                animate={{ y: ['0vh', '100vh'] }}
                transition={{
                  duration: 3.5,
                  repeat: Infinity,
                  ease: 'linear',
                }}
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  top: 0,
                  height: '1px',
                  background:
                    'linear-gradient(90deg, transparent, rgba(255,0,0,0.5), transparent)',
                  pointerEvents: 'none',
                }}
              />
            </motion.section>
          ) : (
            <motion.section
              key="welcome-screen"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45 }}
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '24px',
                backgroundColor: '#000000',
                color: '#FFFFFF',
                fontFamily: 'Arial, sans-serif',
                textAlign: 'center',
              }}
            >
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, ease: 'easeOut' }}
                style={{
                  maxWidth: '700px',
                  color: '#FFFFFF',
                }}
              >
                <div
                  style={{
                    fontSize: 'clamp(40px, 8vw, 76px)',
                    fontWeight: 900,
                    letterSpacing: '-0.065em',
                    lineHeight: 1.05,
                    color: '#FFFFFF',
                    WebkitTextFillColor: '#FFFFFF',
                  }}
                >
                  WELCOME TO
                </div>

                <div
                  style={{
                    marginTop: '8px',
                    fontSize: 'clamp(48px, 10vw, 94px)',
                    fontWeight: 900,
                    letterSpacing: '-0.07em',
                    lineHeight: 1,
                    color: '#FFFFFF',
                  }}
                >
                  <span
                    style={{
                      color: '#FFFFFF',
                      WebkitTextFillColor: '#FFFFFF',
                    }}
                  >
                    TRUST
                  </span>
                  <span
                    style={{
                      color: '#FFFFFF',
                      WebkitTextFillColor: '#FFFFFF',
                    }}
                  >
                    LINE
                  </span>
                </div>
                
                <motion.div
                  initial={{ opacity: 0, scale: 0.7 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3, duration: 0.6 }}
                  style={{
                    display: 'flex',
                    justifyContent: 'center',
                    marginTop: '28px',
                    marginBottom: '4px',
                    color: '#FFFFFF',
                  }}
                >
                  <Fingerprint
                    size={54}
                    strokeWidth={1.4}
                    color="#FFFFFF"
                  />
                </motion.div>


                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: '100%' }}
                  transition={{ duration: 0.8, delay: 0.25 }}
                  style={{
                    height: '2px',
                    maxWidth: '340px',
                    margin: '28px auto',
                    backgroundColor: '#FF0000',
                  }}
                />

                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.4, duration: 0.6 }}
                  style={{
                    margin: 0,
                    color: '#FFFFFF',
                    WebkitTextFillColor: '#FFFFFF',
                    fontSize: '12px',
                    letterSpacing: '0.3em',
                    fontWeight: 600,
                  }}
                >
                  THE EVIDENCE INTELLIGENCE LAYER
                </motion.p>

                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.65, duration: 0.5 }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '9px',
                    marginTop: '48px',
                    color: '#FFFFFF',
                    fontSize: '10px',
                    letterSpacing: '0.2em',
                  }}
                >
                  <ShieldCheck size={14} color="#FF0000" />
                  <span
                    style={{
                      color: '#FFFFFF',
                      WebkitTextFillColor: '#FFFFFF',
                    }}
                  >
                    VERIFIED SYSTEM ENVIRONMENT
                  </span>
                </motion.div>
              </motion.div>
            </motion.section>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
