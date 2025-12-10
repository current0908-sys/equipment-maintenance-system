"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { StatusCards } from "@/components/StatusCards";
import { TicketCard } from "@/components/TicketCard";
import { Button } from "@/components/ui/button";
import { EQUIPMENT_OPTIONS, PRIORITY_OPTIONS, STATUS_OPTIONS } from "@/lib/constants";
import { Plus } from "lucide-react";

interface Ticket {
  id: number;
  createdAt: string;
  status: string;
  priority: string;
  location: string;
  equipmentType: string;
  reporterName: string;
  description: string;
  imageUrls: string[] | null;
}

interface Summary {
  total: number;
  pending: number;
  inProgress: number;
  resolved: number;
}

export default function HomePage() {
  const router = useRouter();
  const [summary, setSummary] = useState<Summary>({
    total: 0,
    pending: 0,
    inProgress: 0,
    resolved: 0,
  });
  const [selectedStatus, setSelectedStatus] = useState<string>("ALL");
  const [selectedPriority, setSelectedPriority] = useState<string>("ALL");
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      const response = await fetch("/api/tickets/stats");
      if (response.ok) {
        const data = await response.json();
        setSummary(data);
      }
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  };

  const fetchTickets = async () => {
    try {
      const params = new URLSearchParams();
      if (selectedStatus !== "ALL") {
        params.append("status", selectedStatus);
      }
      if (selectedPriority !== "ALL") {
        params.append("priority", selectedPriority);
      }

      const response = await fetch(`/api/tickets?${params.toString()}`);
      if (response.ok) {
        const data = await response.json();
        setTickets(data);
      }
    } catch (error) {
      console.error("Error fetching tickets:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
    fetchTickets();
  }, [selectedStatus, selectedPriority]);

  const handleStatusCardSelect = (status: string) => {
    setSelectedStatus(status);
  };

  const handleStatusFilterChange = (status: string) => {
    setSelectedStatus(status);
  };

  const handlePriorityFilterChange = (priority: string) => {
    setSelectedPriority(priority);
  };

  const handleExport = async () => {
    try {
      const params = new URLSearchParams();
      if (selectedStatus !== "ALL") {
        params.append("status", selectedStatus);
      }
      if (selectedPriority !== "ALL") {
        params.append("priority", selectedPriority);
      }

      const response = await fetch(`/api/tickets/export?${params.toString()}`);
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        const now = new Date();
        const timestamp = now
          .toISOString()
          .replace(/[:.]/g, "-")
          .slice(0, 16);
        a.download = `tickets-${timestamp}.xlsx`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } else {
        alert("匯出失敗");
      }
    } catch (error) {
      console.error("Error exporting:", error);
      alert("匯出失敗");
    }
  };

  const handleTicketStatusChange = () => {
    fetchStats();
    fetchTickets();
  };

  return (
    <div className="space-y-6">
      {/* 新增故障回報按鈕 */}
      <div className="flex justify-end">
        <Button onClick={() => router.push("/tickets/new")}>
          <Plus className="w-4 h-4 mr-2" />
          新增故障回報
        </Button>
      </div>

      {/* 狀態卡片 */}
      <StatusCards
        summary={summary}
        selectedStatus={selectedStatus}
        onSelect={handleStatusCardSelect}
      />

      {/* 篩選器和匯出按鈕 */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
        <div className="flex flex-col sm:flex-row gap-4 flex-1">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              狀態篩選
            </label>
            <select
              value={selectedStatus}
              onChange={(e) => handleStatusFilterChange(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            >
              <option value="ALL">全部狀態</option>
              {STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              優先級篩選
            </label>
            <select
              value={selectedPriority}
              onChange={(e) => handlePriorityFilterChange(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            >
              <option value="ALL">全部優先級</option>
              {PRIORITY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="w-full sm:w-auto">
          <Button
            onClick={handleExport}
            variant="outline"
            className="w-full sm:w-auto"
          >
            匯出目前篩選結果 Excel
          </Button>
        </div>
      </div>

      {/* 故障列表 */}
      <div>
        {loading ? (
          <div className="text-center py-8 text-gray-500">載入中...</div>
        ) : tickets.length === 0 ? (
          <div className="text-center py-8 text-gray-500">尚無故障單</div>
        ) : (
          tickets.map((ticket) => (
            <TicketCard
              key={ticket.id}
              ticket={ticket}
              onStatusChange={handleTicketStatusChange}
            />
          ))
        )}
      </div>
    </div>
  );
}

