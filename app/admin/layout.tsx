import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Admin - Dosya Yönetim Sistemi",
    description: "Yönetici paneli - Dosya ve etiket yönetimi",
};

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div>
            {children}
        </div>
    );
}
