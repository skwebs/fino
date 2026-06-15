"use client";

import React, { useState, useEffect, useRef } from "react";
import { Search, X, Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface Item {
  id: string;
  name: string;
  subtext?: string;
  details?: string;
  icon?: React.ReactNode;
  group?: string;
}

interface SearchableBottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  items: Item[];
  onSelect: (id: string) => void;
  selectedId?: string;
  selectedIds?: string[]; // for multi-select (tags)
  isMulti?: boolean;      // for multi-select (tags)
  onMultiSelectDone?: (ids: string[]) => void;
}

export function SearchableBottomSheet({
  isOpen,
  onClose,
  title,
  items,
  onSelect,
  selectedId,
  selectedIds = [],
  isMulti = false,
  onMultiSelectDone,
}: SearchableBottomSheetProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [tempSelectedIds, setTempSelectedIds] = useState<string[]>(selectedIds);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setSearchQuery("");
      setTempSelectedIds(selectedIds);
      // Prevent body scroll when open
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen, selectedIds]);

  if (!isOpen) return null;

  const filteredItems = items.filter((item) => {
    const query = searchQuery.toLowerCase();
    return (
      item.name.toLowerCase().includes(query) ||
      (item.subtext && item.subtext.toLowerCase().includes(query)) ||
      (item.details && item.details.toLowerCase().includes(query)) ||
      (item.group && item.group.toLowerCase().includes(query))
    );
  });

  // Group items if they have a group property
  const groupedItems: Record<string, Item[]> = {};
  const hasGroups = items.some(item => item.group);

  if (hasGroups) {
    filteredItems.forEach(item => {
      const groupName = item.group || "Others";
      if (!groupedItems[groupName]) {
        groupedItems[groupName] = [];
      }
      groupedItems[groupName].push(item);
    });
  }

  const handleItemClick = (id: string) => {
    if (isMulti) {
      setTempSelectedIds((prev) =>
        prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
      );
    } else {
      onSelect(id);
      onClose();
    }
  };

  const handleDone = () => {
    if (onMultiSelectDone) {
      onMultiSelectDone(tempSelectedIds);
    }
    onClose();
  };

  const renderItem = (item: Item) => {
    const isSelected = isMulti
      ? tempSelectedIds.includes(item.id)
      : selectedId === item.id;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => handleItemClick(item.id)}
        className={cn(
          "w-full text-left py-2.5 px-2.5 rounded-xl flex items-center justify-between transition-colors",
          "hover:bg-slate-50 active:bg-slate-100/80",
          isSelected && "bg-blue-50/50 hover:bg-blue-50/80"
        )}
      >
        <div className="flex items-center gap-3 min-w-0 flex-1">
          {item.icon && (
            <div className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 shrink-0">
              {item.icon}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-slate-900 truncate text-sm">
              {item.name}
            </p>
            {item.subtext && (
              <p className="text-xs text-slate-400 truncate mt-0.5">
                {item.subtext}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0 ml-2">
          {item.details && (
            <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
              {item.details}
            </span>
          )}
          {isSelected && (
            <div className="w-5 h-5 rounded-full bg-blue-600 flex items-center justify-center text-white shrink-0">
              <Check size={12} strokeWidth={3} />
            </div>
          )}
        </div>
      </button>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/60 backdrop-blur-sm sm:items-center p-0 sm:p-4 transition-all duration-300">
      {/* Backdrop click */}
      <div className="absolute inset-0 cursor-default" onClick={onClose} />

      {/* Sheet / Dialog Panel */}
      <div
        className={cn(
          "relative w-full bg-white flex flex-col focus:outline-none transition-all duration-300 shadow-2xl overflow-hidden",
          // Mobile: slide up from bottom, round top corners
          "rounded-t-2xl max-h-[85dvh] sm:h-auto",
          // Desktop: centered card
          "sm:max-w-lg sm:rounded-2xl sm:max-h-[80vh]"
        )}
      >
        {/* Mobile Drag Indicator */}
        <div className="w-12 h-1 bg-slate-200 rounded-full mx-auto my-3 shrink-0 sm:hidden" />

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 shrink-0">
          <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Search Input */}
        <div className="px-6 py-3 shrink-0">
          <div className="relative">
            <Search className="absolute left-3 top-3 text-slate-400" size={18} />
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-sm"
            />
          </div>
        </div>

        {/* Scrollable list */}
        <div className="flex-1 overflow-y-auto px-6 py-2 min-h-0">
          {filteredItems.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-sm">
              No results found
            </div>
          ) : hasGroups ? (
            <div className="space-y-4">
              {Object.keys(groupedItems)
                .sort((a, b) => {
                  const groupOrder = ["Bank Accounts", "Credit Cards", "Cash Accounts", "People / Ledger Accounts"];
                  const indexA = groupOrder.indexOf(a);
                  const indexB = groupOrder.indexOf(b);
                  if (indexA === -1 && indexB === -1) return a.localeCompare(b);
                  if (indexA === -1) return 1;
                  if (indexB === -1) return -1;
                  return indexA - indexB;
                })
                .map((group) => (
                  <div key={group} className="space-y-1">
                    <h4 className="px-2.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                      {group}
                    </h4>
                    <div className="divide-y divide-slate-50">
                      {groupedItems[group].map(renderItem)}
                    </div>
                  </div>
                ))}
            </div>
          ) : (
            <div className="divide-y divide-slate-50">
              {filteredItems.map(renderItem)}
            </div>
          )}
        </div>

        {/* Multi-select Footer Action */}
        {isMulti && (
          <div className="p-6 border-t border-slate-100 shrink-0 bg-white rounded-b-2xl">
            <button
              type="button"
              onClick={handleDone}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-xl shadow-md transition-colors"
            >
              Done ({tempSelectedIds.length} selected)
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
