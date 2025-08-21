import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Calendar, Clock, MapPin, ExternalLink, Edit, Home } from "lucide-react"
import { createServerClient } from "@/lib/supabase"
import { formatDate, formatTime, sortScheduleItems } from "@/lib/utils"
import Link from "next/link"
import { CopyButton } from "@/components/copy-button"

function ShareSection({ itineraryId }: { itineraryId: string }) {
  "use client"

  const currentUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/itinerary/${itineraryId}`
      : `https://v0-travel-schedule-app-fawn.vercel.app/itinerary/${itineraryId}`

  return (
    <div className="flex gap-2">
      <CopyButton text={currentUrl} />
      <Link href={`/itinerary/${itineraryId}/edit`}>
        <Button variant="outline" size="sm">
          <Edit className="w-4 h-4 mr-2" />
          編集する
        </Button>
      </Link>
    </div>
  )
}

interface Props {
  params: { id: string }
}

export default async function ItineraryPage({ params }: Props) {
  const supabase = createServerClient()

  // 旅のしおりを取得
  const { data: itinerary, error: itineraryError } = await supabase
    .from("itineraries")
    .select("*")
    .eq("id", params.id)
    .single()

  if (itineraryError || !itinerary) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="text-center py-8">
            <h2 className="text-xl font-semibold mb-2">しおりが見つかりません</h2>
            <p className="text-muted-foreground mb-4">指定されたしおりは存在しないか、削除されています。</p>
            <Link href="/">
              <Button>トップページに戻る</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  const { data: scheduleItems = [], error: scheduleError } = await supabase
    .from("schedule_items")
    .select("*")
    .eq("itinerary_id", params.id)

  console.log("[v0] Viewing page - Fetched schedule items:", {
    itineraryId: params.id,
    itemCount: scheduleItems.length,
    items: scheduleItems.map((item) => ({
      id: item.id,
      title: item.title,
      date: item.date,
      created_at: item.created_at,
    })),
    error: scheduleError,
  })

  const sortedScheduleItems = sortScheduleItems(scheduleItems)

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* ヘッダー */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <CardTitle className="text-2xl mb-2">{itinerary.title}</CardTitle>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    {formatDate(itinerary.start_date)} - {formatDate(itinerary.end_date)}
                  </div>
                </div>
              </div>
              <ShareSection itineraryId={params.id} />
            </div>
          </CardHeader>
          {itinerary.description && (
            <CardContent>
              <div className="bg-primary/10 p-4 rounded-lg">
                <h3 className="font-semibold mb-2">概要・注意事項</h3>
                <p className="text-foreground whitespace-pre-wrap">{itinerary.description}</p>
              </div>
            </CardContent>
          )}
        </Card>

        {/* スケジュール */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">スケジュール</h2>

          {sortedScheduleItems.length === 0 ? (
            <Card>
              <CardContent className="text-center py-8">
                <p className="text-muted-foreground">まだスケジュールが登録されていません。</p>
                <Link href={`/itinerary/${params.id}/edit`}>
                  <Button className="mt-4">
                    <Edit className="w-4 h-4 mr-2" />
                    スケジュールを追加
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            sortedScheduleItems.map((item) => (
              <Card key={item.id}>
                <CardContent className="p-6">
                  <div className="flex flex-col md:flex-row gap-4">
                    <div className="md:w-32 flex-shrink-0">
                      <Badge variant="outline" className="mb-2">
                        {formatDate(item.date)}
                      </Badge>
                      {item.time && (
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <Clock className="w-4 h-4" />
                          {formatTime(item.time)}
                        </div>
                      )}
                    </div>

                    <div className="flex-1">
                      <h3 className="text-lg font-semibold mb-2">{item.title}</h3>
                      {item.content && <p className="text-foreground mb-3 whitespace-pre-wrap">{item.content}</p>}

                      <div className="flex flex-wrap gap-2">
                        {item.image_url && (
                          <img
                            src={item.image_url || "/placeholder.svg"}
                            alt={item.title}
                            className="w-24 h-24 object-cover rounded-lg"
                          />
                        )}

                        {item.external_url && (
                          <a
                            href={item.external_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-primary hover:text-primary/80 text-sm"
                          >
                            <ExternalLink className="w-4 h-4" />
                            外部リンク
                          </a>
                        )}

                        {item.map_url && (
                          <a
                            href={item.map_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-primary hover:text-primary/80 text-sm"
                          >
                            <MapPin className="w-4 h-4" />
                            地図を見る
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {/* フッター */}
        <div className="mt-12 text-center">
          <Link href="/">
            <Button variant="outline" className="flex items-center gap-2 mx-auto bg-transparent">
              <Home className="w-4 h-4" />
              ホームに戻る
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
