"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";
import { toast } from "react-toastify";

type DonationRequest = {
  _id: string;
  recipientName: string;
  recipientBloodGroup: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospitalName: string;
  fullAddress: string;
  donationDate: string;
  donationTime: string;
  requestMessage?: string;
  status: string;
  donorName?: string;
  donorEmail?: string;
};

type RequestsResponse = {
  success: boolean;
  total: number;
  donationRequests: DonationRequest[];
};

export default function MyDonationRequestsPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [selectedRequest, setSelectedRequest] =
    useState<DonationRequest | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadRequests = useCallback(async () => {
    try {
      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Authentication required.");
      }

      const endpoint =
        filter === "all"
          ? "/api/donation-requests"
          : `/api/donation-requests?status=${filter}`;

      const result = await apiRequest<RequestsResponse>(endpoint, {
        token,
        cache: "no-store",
      });

      setRequests(result.donationRequests || []);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not load donation requests."
      );
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    if (isPending || !session?.user) return;

    setLoading(true);
    loadRequests();
  }, [isPending, session, loadRequests]);

  const deleteRequest = async () => {
    if (!selectedRequest) return;

    setDeleting(true);

    try {
      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Authentication required.");
      }

      await apiRequest(`/api/donation-requests/${selectedRequest._id}`, {
        method: "DELETE",
        token,
      });

      setRequests((current) =>
        current.filter((request) => request._id !== selectedRequest._id)
      );

      toast.success("Donation request deleted successfully.");
      setSelectedRequest(null);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not delete donation request."
      );
    } finally {
      setDeleting(false);
    }
  };

  if (isPending || loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-red-100 border-t-[#C8102E]" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">
            My Donation Requests
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            View and manage your blood donation requests.
          </p>
        </div>

        <Link
          href="/dashboard/create-donation-request"
          className="rounded-xl bg-[#C8102E] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#A30D25]"
        >
          + Create Request
        </Link>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="font-semibold text-gray-700">
          Total Requests: {requests.length}
        </p>

        <select
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#C8102E]"
        >
          <option value="all">All Requests</option>
          <option value="pending">Pending</option>
          <option value="inprogress">In Progress</option>
          <option value="done">Done</option>
          <option value="canceled">Canceled</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-gray-100 bg-white shadow-sm">
        <table className="w-full min-w-[1000px] text-left text-sm">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              <th className="px-5 py-4">Recipient</th>
              <th className="px-5 py-4">Blood Group</th>
              <th className="px-5 py-4">Location</th>
              <th className="px-5 py-4">Date & Time</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4">Donor</th>
              <th className="px-5 py-4">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {requests.map((request) => (
              <tr key={request._id}>
                <td className="px-5 py-4">
                  <p className="font-bold text-gray-900">
                    {request.recipientName}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    {request.hospitalName}
                  </p>
                </td>

                <td className="px-5 py-4">
                  <span className="rounded-lg bg-red-50 px-3 py-2 font-bold text-[#C8102E]">
                    {request.recipientBloodGroup}
                  </span>
                </td>

                <td className="px-5 py-4 text-gray-600">
                  {request.recipientUpazila}, {request.recipientDistrict}
                </td>

                <td className="px-5 py-4 text-gray-600">
                  {request.donationDate}
                  <p className="mt-1 text-xs">{request.donationTime}</p>
                </td>

                <td className="px-5 py-4">
                  <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold capitalize text-gray-700">
                    {request.status}
                  </span>
                </td>

                <td className="px-5 py-4 text-gray-600">
                  {request.donorName || "Not assigned"}
                </td>

                <td className="px-5 py-4">
                  <div className="flex flex-wrap gap-2">
                    <Link
                      href={`/dashboard/edit-donation-request/${request._id}`}
                      className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-bold text-blue-700"
                    >
                      View
                    </Link>

                    {request.status === "pending" && (
                      <>
                        <Link
                          href={`/dashboard/edit-donation-request/${request._id}`}
                          className="rounded-lg bg-amber-50 px-3 py-2 text-xs font-bold text-amber-700"
                        >
                          Edit
                        </Link>

                        <button
                          onClick={() => setSelectedRequest(request)}
                          className="rounded-lg bg-red-50 px-3 py-2 text-xs font-bold text-red-700"
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}

            {requests.length === 0 && (
              <tr>
                <td
                  colSpan={7}
                  className="px-5 py-12 text-center text-gray-500"
                >
                  No donation requests found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {selectedRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-2xl text-[#C8102E]">
              !
            </div>

            <h2 className="mt-4 text-xl font-extrabold text-gray-900">
              Delete Donation Request?
            </h2>

            <p className="mt-3 text-sm leading-6 text-gray-500">
              Are you sure you want to delete the request for{" "}
              <strong className="text-gray-800">
                {selectedRequest.recipientName}
              </strong>
              ? This action cannot be undone.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setSelectedRequest(null)}
                disabled={deleting}
                className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-bold text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>

              <button
                onClick={deleteRequest}
                disabled={deleting}
                className="rounded-xl bg-[#C8102E] px-5 py-3 text-sm font-bold text-white hover:bg-[#A30D25] disabled:opacity-60"
              >
                {deleting ? "Deleting..." : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}