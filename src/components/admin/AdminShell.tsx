"use client";

import { useState, type ReactNode } from "react";
import { Toaster } from "sonner";

import AdminSidebar from "./AdminSidebar";
import AdminHeader from "./AdminHeader";

import styles from "./AdminShell.module.css";

interface AdminShellProps {
  children: ReactNode;
}

export default function AdminShell({ children }: AdminShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className={styles.shell} dir="rtl">
      <AdminSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className={styles.mainArea}>
        <AdminHeader onMenuClick={() => setSidebarOpen(true)} />

        <main className={styles.content}>{children}</main>
      </div>

      <Toaster position="top-left" richColors closeButton />
    </div>
  );
}