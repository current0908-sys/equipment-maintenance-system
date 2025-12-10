"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import {
  STATUS_MAP,
  PRIORITY_MAP,
  EQUIPMENT_TYPE_MAP,
  STATUS_OPTIONS,
} from "@/lib/constants";

interface TicketCardProps {
  ticket: {
    id: number;
    createdAt: string;
    status: string;
    priority: string;
    location: string;
    equipmentType: string;
    reporterName: string;
    description: string;
    imageUrls: string[] | null;
  };
  onStatusChange: () => void;
}

export function TicketCard({ ticket, onStatusChange }: TicketCardProps) {
  const [isUpdating, setIsUpdating] = useState(false);

  const handleStatusChange = async (newStatus: string) => {
    if (isUpdating) return;

    setIsUpdating(true);
    try {
      const response = await fetch(`/api/tickets/${ticket.id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (response.ok) {
        onStatusChange();
      } else {
        alert("更新狀態失敗");
      }
    } catch (error) {
      console.error("Error updating status:", error);
      alert("更新狀態失敗");
    } finally {
      setIsUpdating(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString("zh-TW", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "PENDING":
        return "bg-yellow-100 text-yellow-800";
      case "IN_PROGRESS":
        return "bg-blue-100 text-blue-800";
      case "RESOLVED":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "LOW":
        return "bg-gray-100 text-gray-800";
      case "MEDIUM":
        return "bg-orange-100 text-orange-800";
      case "HIGH":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const imageUrls = ticket.imageUrls || [];
  const displayImages = imageUrls.slice(0, 3);

  return (
    <Card className="mb-4">
      <CardContent className="p-4">
        <div className="flex flex-col space-y-3">
          {/* 頂部：編號和時間 */}
          <div className="flex justify-between items-start">
            <div>
              <span className="text-lg font-semibold text-gray-900">
                #{ticket.id}
              </span>
              <span className="text-sm text-gray-500 ml-2">
                {formatDate(ticket.createdAt)}
              </span>
            </div>
            <div className="flex gap-2">
              <span
                className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                  ticket.status
                )}`}
              >
                {STATUS_MAP[ticket.status] || ticket.status}
              </span>
              <span
                className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(
                  ticket.priority
                )}`}
              >
                {PRIORITY_MAP[ticket.priority] || ticket.priority}
              </span>
            </div>
          </div>

          {/* 內容 */}
          <div className="space-y-2">
            <div>
              <span className="text-sm text-gray-600">位置：</span>
              <span className="text-sm font-medium">{ticket.location}</span>
            </div>
            <div>
              <span className="text-sm text-gray-600">設備類型：</span>
              <span className="text-sm font-medium">
                {EQUIPMENT_TYPE_MAP[ticket.equipmentType] ||
                  ticket.equipmentType}
              </span>
            </div>
            <div>
              <span className="text-sm text-gray-600">報告人：</span>
              <span className="text-sm font-medium">{ticket.reporterName}</span>
            </div>
            <div>
              <span className="text-sm text-gray-600">故障說明：</span>
              <p className="text-sm text-gray-900 mt-1 line-clamp-3">
                {ticket.description}
              </p>
            </div>
          </div>

          {/* 圖片縮圖 */}
          {displayImages.length > 0 && (
            <div className="flex gap-2 mt-2">
              {displayImages.map((url, index) => (
                <a
                  key={index}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block"
                >
                  <img
                    src={url}
                    alt={`報修圖片 ${index + 1}`}
                    className="w-16 h-16 object-cover rounded border border-gray-200 hover:opacity-80 transition-opacity"
                  />
                </a>
              ))}
            </div>
          )}

          {/* 變更狀態控制 */}
          <div className="pt-2 border-t border-gray-200">
            <label className="text-sm text-gray-600 mb-1 block">
              變更狀態：
            </label>
            <select
              value={ticket.status}
              onChange={(e) => handleStatusChange(e.target.value)}
              disabled={isUpdating}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

