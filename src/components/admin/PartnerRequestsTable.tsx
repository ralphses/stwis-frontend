'use client';

import React from 'react';
import { PartnerRequest } from '@/types';
import {
  Building2,
  Mail,
  Phone,
  MapPin,
  Check,
  X,
  Clock,
  CheckCircle,
  XCircle,
  Boxes,
  Eye,
} from 'lucide-react';

interface PartnerRequestsTableProps {
  requests: PartnerRequest[];
  loading?: boolean;
  onViewDetails?: (request: PartnerRequest) => void;
  onApprove: (request: PartnerRequest) => void;
  onReject: (request: PartnerRequest) => void;
  processingRef?: string | null;
  isSuperAdmin?: boolean;
}

export const PartnerRequestsTable: React.FC<PartnerRequestsTableProps> = ({
  requests,
  loading = false,
  onViewDetails,
  onApprove,
  onReject,
  processingRef,
}) => {
  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-12 text-center">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-primary-600 border-t-transparent" />
        <p className="mt-3 text-sm text-slate-500 font-medium">Loading partner applications...</p>
      </div>
    );
  }

  if (requests.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-12 text-center">
        <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400 mb-3">
          <Building2 className="w-6 h-6" />
        </div>
        <h3 className="text-base font-semibold text-slate-800">No partner applications found</h3>
        <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
          When merchants apply through the partnership section on the homepage, their requests will appear here for review.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-6 py-3.5 font-semibold text-slate-700">Business / Applicant</th>
              <th className="px-6 py-3.5 font-semibold text-slate-700">Contact Details</th>
              <th className="px-6 py-3.5 font-semibold text-slate-700">Address</th>
              <th className="px-6 py-3.5 font-semibold text-slate-700">Categories</th>
              <th className="px-6 py-3.5 font-semibold text-slate-700">Status</th>
              <th className="px-6 py-3.5 font-semibold text-slate-700 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {requests.map((req) => {
              const isProcessing = processingRef === req.reference;

              let statusBadge = (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-amber-50 text-amber-700 border border-amber-200">
                  <Clock className="w-2.5 h-2.5 shrink-0" />
                  <span>Pending Review</span>
                </span>
              );

              if (req.status === 'APPROVED') {
                statusBadge = (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <CheckCircle className="w-2.5 h-2.5 shrink-0" />
                    <span>Approved</span>
                  </span>
                );
              } else if (req.status === 'REJECTED') {
                statusBadge = (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-rose-50 text-rose-700 border border-rose-200">
                    <XCircle className="w-2.5 h-2.5 shrink-0" />
                    <span>Rejected</span>
                  </span>
                );
              }

              return (
                <tr key={req.reference} className="hover:bg-slate-50/70 transition">
                  <td className="px-6 py-4">
                    <button
                      type="button"
                      onClick={() => onViewDetails?.(req)}
                      className="text-left group cursor-pointer"
                    >
                      <div className="font-semibold text-slate-900 group-hover:text-emerald-700 transition flex items-center gap-1.5">
                        <span>{req.business_name}</span>
                        <Eye className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 text-emerald-600 transition shrink-0" />
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">Ref: {req.reference}</div>
                      <div className="text-xs text-slate-600 mt-1 font-medium">Rep: {req.contact_name}</div>
                    </button>
                  </td>

                  <td className="px-6 py-4 space-y-1">
                    <div className="flex items-center gap-1.5 text-xs text-slate-600">
                      <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <a href={`mailto:${req.email}`} className="hover:text-emerald-700 hover:underline">{req.email}</a>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-slate-600">
                      <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <a href={`tel:${req.phone}`} className="hover:text-emerald-700">{req.phone}</a>
                    </div>
                  </td>

                  <td className="px-6 py-4 max-w-xs">
                    <div className="flex items-start gap-1.5 text-xs text-slate-600">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                      <span className="line-clamp-2">{req.business_address}</span>
                    </div>
                  </td>

                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1 max-w-xs">
                      {req.product_categories && req.product_categories.length > 0 ? (
                        req.product_categories.map((c, i) => (
                          <span
                            key={i}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium bg-slate-100 text-slate-700"
                          >
                            <Boxes className="w-3 h-3 text-slate-400" />
                            {c}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-slate-400">All categories</span>
                      )}
                    </div>
                  </td>

                  <td className="px-6 py-4">{statusBadge}</td>

                  <td className="px-6 py-4 text-right">
                    <div className="inline-flex items-center gap-1.5 justify-end">
                      <button
                        type="button"
                        onClick={() => onViewDetails?.(req)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition cursor-pointer"
                        title="View Full Details"
                      >
                        <Eye className="w-3.5 h-3.5 text-slate-500" />
                        <span>View</span>
                      </button>

                      {req.status === 'PENDING' && (
                        <>
                          <button
                            type="button"
                            disabled={isProcessing}
                            onClick={() => onApprove(req)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white transition disabled:opacity-50 cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            Approve
                          </button>
                          <button
                            type="button"
                            disabled={isProcessing}
                            onClick={() => onReject(req)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-rose-50 text-rose-600 hover:bg-rose-100 transition disabled:opacity-50 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                            Reject
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
