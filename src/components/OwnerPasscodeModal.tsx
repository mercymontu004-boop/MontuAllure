import React, { useEffect, useState } from 'react';
import { LogOut, ShieldCheck, X } from 'lucide-react';
import {
  ADMIN_EMAIL,
  formatGoogleAuthError,
  signInOwnerWithGoogle,
  signOutOwnerGoogle,
} from '../lib/firebase';

export type OwnerModalMode = 'signin';

interface OwnerPasscodeModalProps {
  isOpen: boolean;
  purposeLabel?: string;
  signedInEmail: string | null;
  onClose: () => void;
  onAuthenticated: () => void;
}

export const OwnerPasscodeModal: React.FC<OwnerPasscodeModalProps> = ({
  isOpen,
  purposeLabel = 'Admin Cursor & Owner Console',
  signedInEmail,
  onClose,
  onAuthenticated,
}) => {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isWrongAccount =
    Boolean(signedInEmail) &&
    signedInEmail?.toLowerCase() !== ADMIN_EMAIL.toLowerCase();

  const handleGoogleSignIn = async () => {
    setError('');
    setSubmitting(true);
    try {
      const cred = await signInOwnerWithGoogle();
      const email = cred.user.email || '';
      if (!cred.user.emailVerified || email.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
        setError(
          `Signed in as ${email || 'another account'}. Please sign in with the verified owner Google account (${ADMIN_EMAIL}).`
        );
        return;
      }
      onAuthenticated();
    } catch (err) {
      setError(formatGoogleAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignOut = async () => {
    setError('');
    try {
      await signOutOwnerGoogle();
    } catch {
      // Ignore sign-out errors
    }
  };

  return (
    <div
      data-admin-ignore="true"
      role="dialog"
      aria-modal="true"
      aria-label="Boutique Owner Sign-In"
      className="fixed inset-0 z-[70] flex items-center justify-center p-4"
    >
      <div
        className="absolute inset-0 bg-[#141311]/75 backdrop-blur-[3px]"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-md bg-[#FFFDF9] dark:bg-[#191714] border border-[#C6A667]/60 shadow-2xl overflow-hidden">
        <div className="bg-[#1C1A17] px-6 py-4 border-b border-[#322C24] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 border border-[#C6A667]/60 flex items-center justify-center text-[#DFCCA2]">
              <ShieldCheck className="w-4 h-4" />
            </span>
            <div>
              <p className="text-[10.5px] uppercase tracking-[0.18em] text-[#DFCCA2] font-medium">
                Private Owner Access
              </p>
              <h2 className="font-serif text-[20px] leading-tight text-[#FAF7F2]">
                Owner Google Sign-In
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close owner access dialog"
            className="w-8 h-8 inline-flex items-center justify-center text-[#C8BFAF] hover:text-[#FAF7F2] hover:bg-[#2E2A24] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <p className="text-[13.5px] leading-relaxed text-[#5A5247] dark:text-[#B9B0A0]">
            Sign in with your verified boutique owner Google account (
            <strong className="text-[#1C1A17] dark:text-[#F5EFE4]">{ADMIN_EMAIL}</strong>)
            to unlock {purposeLabel} and sync updates directly to the cloud.
          </p>

          {isWrongAccount && !error && (
            <div
              role="alert"
              className="px-3.5 py-2.5 text-[12.5px] bg-[#FBF4E4] dark:bg-[#2A2317] border border-[#C6A667]/60 text-[#6F531D] dark:text-[#DFCCA2]"
            >
              Currently signed in as <strong>{signedInEmail}</strong>, which is not the
              registered owner account.
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="px-3.5 py-2.5 text-[12.5px] bg-[#FBF2F0] dark:bg-[#2E1E1B] border border-[#D8A79D] dark:border-[#6A3C33] text-[#8B2E22] dark:text-[#F0B4A8]"
            >
              {error}
            </div>
          )}

          <div className="pt-1 flex flex-wrap items-center justify-end gap-2.5">
            {signedInEmail && (
              <button
                type="button"
                onClick={() => {
                  void handleSignOut();
                }}
                className="mr-auto inline-flex items-center gap-1.5 px-3 py-2 text-[12px] font-medium text-[#686054] dark:text-[#A99F8F] hover:text-[#1C1A17] dark:hover:text-[#FAF7F2] cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign out
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-[12.5px] font-medium border border-[#D9CFC0] dark:border-[#3A352D] text-[#5A5247] dark:text-[#C8BFAF] hover:border-[#1C1A17] dark:hover:border-[#C6A667] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() => {
                void handleGoogleSignIn();
              }}
              className="px-5 py-2.5 text-[12.5px] font-semibold tracking-[0.04em] bg-[#1C1A17] hover:bg-[#2E2A24] dark:bg-[#CFAF70] dark:hover:bg-[#DFC186] text-[#FAF7F2] dark:text-[#0E0C0A] border border-[#C6A667]/60 disabled:opacity-60 cursor-pointer transition-colors"
            >
              {submitting ? 'Signing in...' : 'Continue with Google'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
