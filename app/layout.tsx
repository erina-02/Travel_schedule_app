import type React from "react"
import type { Metadata } from "next"
import { Inter, Noto_Sans_JP } from "next/font/google"
import "./globals.css"
import { cn } from "@/lib/utils"

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" })
const notoSansJp = Noto_Sans_JP({ subsets: ["latin"], variable: "--font-noto-sans-jp" })

export const metadata: Metadata = {
  title: "旅のしおり - 簡単作成・共有",
  description: "会員登録不要で誰でも手軽に作成・閲覧・編集できる旅行スケジュール共有アプリ",
  openGraph: {
    title: "旅のしおり - 簡単作成・共有",
    description: "会員登録不要で誰でも手軽に作成・閲覧・編集できる旅行スケジュール共有アプリ",
    url: "https://v0.dev/travel-itinerary-app", // 実際のデプロイURLに置き換える
    siteName: "旅のしおり",
    images: [
      {
        url: "/placeholder.svg?height=630&width=1200", // OGP画像
        width: 1200,
        height: 630,
        alt: "旅のしおりアプリのヒーロー画像",
      },
    ],
    locale: "ja_JP",
    type: "website",
  },
    generator: 'v0.app'
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ja">
      <body className={cn("min-h-screen bg-background font-sans antialiased", inter.variable, notoSansJp.variable)}>
        {children}
      </body>
    </html>
  )
}
