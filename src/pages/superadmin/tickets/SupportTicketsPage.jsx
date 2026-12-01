import React, { useState, useEffect } from 'react';
import superAdminApi from '../../../services/superAdminApi';
import { StatusBadge } from '../../../components/superadmin/StatusBadge';
import { LifeBuoy, Search, Filter, MessageSquare, Send, RefreshCw, ChevronLeft, ChevronRight } from 'lucide-react';
import { Select, Modal, Input, message, Spin } from 'antd';

export const SupportTicketsPage = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });

  // Reply modal
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [replyMessage, setReplyMessage] = useState('');
  const [replyStatus, setReplyStatus] = useState('in_progress');
  const [replyLoading, setReplyLoading] = useState(false);

  const fetchTickets = async (page = 1) => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: String(page),
        limit: String(pagination.limit),
        search,
        status,
      });

      const res = await superAdminApi.get(`/tickets?${params.toString()}`);
      if (res.data.success) {
        setTickets(res.data.data);
        setPagination(res.data.pagination);
      }
    } catch (err) {
      message.error('Failed to load support tickets');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets(1);
  }, [status]);

  const handleReplySubmit = async () => {
    if (!selectedTicket || !replyMessage.trim()) {
      message.error('Please enter a response message.');
      return;
    }

    try {
      setReplyLoading(true);
      const res = await superAdminApi.post(`/tickets/${selectedTicket._id}/reply`, {
        message: replyMessage.trim(),
        status: replyStatus,
      });

      if (res.data.success) {
        message.success('Reply submitted successfully!');
        setReplyMessage('');
        setSelectedTicket(null);
        fetchTickets(pagination.page);
      }
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to submit reply');
    } finally {
      setReplyLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-xl font-bold text-slate-900 m-0">Customer Support Inquiries</h2>
          <p className="text-xs text-slate-500 mt-1 m-0">
            Centrally manage technical assistance requests, billing questions, and feature inquiries from Owners
          </p>
        </div>

        <button onClick={() => fetchTickets(pagination.page)} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-600 hover:text-amber-700 hover:border-amber-300 transition-all shadow-sm">
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between gap-4">
        <form onSubmit={(e) => { e.preventDefault(); fetchTickets(1); }} className="max-w-md relative w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by ticket code or subject..."
            className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 pl-10 pr-4 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#B88A2E] focus:ring-1 focus:ring-[#B88A2E] transition-colors"
          />
        </form>

        <Select
          value={status}
          onChange={(val) => setStatus(val)}
          placeholder="Filter Status"
          className="w-40"
          options={[
            { value: '', label: 'All Tickets' },
            { value: 'open', label: 'Open' },
            { value: 'in_progress', label: 'In Progress' },
            { value: 'resolved', label: 'Resolved' },
            { value: 'closed', label: 'Closed' },
          ]}
        />
      </div>

      {/* Tickets Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-50 text-slate-600 uppercase text-[10px] tracking-wider border-b border-slate-200 font-bold">
              <tr>
                <th className="px-5 py-3.5">Ticket Code</th>
                <th className="px-4 py-3.5">Business & Owner</th>
                <th className="px-4 py-3.5">Subject</th>
                <th className="px-4 py-3.5">Priority</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Updated</th>
                <th className="px-5 py-3.5 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={7} className="py-16 text-center text-slate-400"><Spin /></td></tr>
              ) : tickets.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center text-slate-400">
                    <LifeBuoy className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="font-semibold text-slate-700 m-0">No support tickets found</p>
                  </td>
                </tr>
              ) : (
                tickets.map((t) => (
                  <tr key={t._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-5 py-4 font-mono font-bold text-amber-800">{t.ticketCode}</td>
                    <td className="px-4 py-4">
                      <div className="font-bold text-slate-900">{t.organizationId?.name}</div>
                      <div className="text-[11px] text-slate-500">{t.ownerId?.email}</div>
                    </td>
                    <td className="px-4 py-4 font-semibold text-slate-800">{t.subject}</td>
                    <td className="px-4 py-4 uppercase text-[11px] font-bold text-amber-600">{t.priority}</td>
                    <td className="px-4 py-4"><StatusBadge status={t.status} /></td>
                    <td className="px-4 py-4 text-slate-500 text-[11px]">{new Date(t.updatedAt).toLocaleDateString()}</td>
                    <td className="px-5 py-4 text-center">
                      <button
                        onClick={() => setSelectedTicket(t)}
                        className="px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 hover:text-amber-800 hover:bg-amber-50 hover:border-amber-300 text-xs font-semibold flex items-center gap-1.5 mx-auto shadow-sm transition-all"
                      >
                        <MessageSquare className="w-3.5 h-3.5 text-amber-600" /> Reply
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500 font-medium">
          <span>Page {pagination.page} of {pagination.totalPages} ({pagination.total} tickets)</span>
          <div className="flex items-center gap-2">
            <button onClick={() => fetchTickets(pagination.page - 1)} disabled={pagination.page <= 1 || loading} className="p-1.5 rounded-lg bg-white border border-slate-200 disabled:opacity-40 hover:bg-slate-100 transition-colors shadow-sm">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button onClick={() => fetchTickets(pagination.page + 1)} disabled={pagination.page >= pagination.totalPages || loading} className="p-1.5 rounded-lg bg-white border border-slate-200 disabled:opacity-40 hover:bg-slate-100 transition-colors shadow-sm">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Reply Modal */}
      <Modal
        open={!!selectedTicket}
        onCancel={() => setSelectedTicket(null)}
        onOk={handleReplySubmit}
        confirmLoading={replyLoading}
        title={<span className="text-slate-900 font-bold">Reply to Ticket {selectedTicket?.ticketCode}</span>}
        okText="Submit Response"
        styles={{ content: { backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', color: '#0F172A' } }}
      >
        {selectedTicket && (
          <div className="space-y-4 pt-3 text-xs text-slate-700">
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <span className="font-bold text-amber-800">{selectedTicket.subject}</span>
              <p className="text-[11px] text-slate-500 mt-1 m-0">From: {selectedTicket.organizationId?.name} ({selectedTicket.ownerId?.email})</p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Your Response</label>
              <Input.TextArea
                rows={4}
                value={replyMessage}
                onChange={(e) => setReplyMessage(e.target.value)}
                placeholder="Type your official administrative reply..."
                className="!bg-slate-50 !border-slate-300 !text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Update Status</label>
              <Select
                value={replyStatus}
                onChange={(val) => setReplyStatus(val)}
                className="w-full"
                options={[
                  { value: 'in_progress', label: 'In Progress' },
                  { value: 'resolved', label: 'Resolved' },
                  { value: 'closed', label: 'Closed' },
                ]}
              />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
