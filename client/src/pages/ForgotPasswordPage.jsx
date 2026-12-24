import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, MailWarning } from 'lucide-react';
import { AuthLayout } from '../layouts/AuthLayout';

export function ForgotPasswordPage() {
  return (
    <AuthLayout
      title="Password recovery"
      subtitle="Resetting access to your TeamFlow account"
    >
      <div className="space-y-4">
        <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <MailWarning className="w-5 h-5 shrink-0 text-amber-600 mt-0.5" />
          <div>
            <p className="font-medium">Automated email reset is not configured</p>
            <p className="mt-1 text-amber-800">
              This deployment does not have an outbound SMTP email service enabled. If you are locked out, please contact your workspace Administrator to reset your credentials, or change your password from Settings once signed in.
            </p>
          </div>
        </div>

        <Link
          to="/login"
          className="inline-flex items-center justify-center gap-2 w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to sign in
        </Link>
      </div>
    </AuthLayout>
  );
}
