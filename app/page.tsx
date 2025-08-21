import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { MapPin, Calendar, Users, Share2 } from "lucide-react"
import Link from "next/link"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-white">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* ヘッダー */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-foreground mb-4">旅のしおり</h1>
          <p className="text-lg text-muted-foreground mb-8">
            会員登録不要で簡単に作成・共有できる旅行スケジュール管理アプリ
          </p>
          <Link href="/create">
            <Button size="lg" className="px-8 py-3 text-lg">
              <Calendar className="w-5 h-5 mr-2" />
              しおりを作成する
            </Button>
          </Link>
        </div>

        {/* 特徴 */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <Card className="text-center">
            <CardHeader>
              <Share2 className="w-12 h-12 text-primary mx-auto mb-2" />
              <CardTitle className="text-lg">簡単共有</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>URLを共有するだけで、誰でも旅行スケジュールを確認できます</CardDescription>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <Users className="w-12 h-12 text-primary mx-auto mb-2" />
              <CardTitle className="text-lg">会員登録不要</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>面倒な会員登録やアプリのダウンロードは一切不要です</CardDescription>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <MapPin className="w-12 h-12 text-primary mx-auto mb-2" />
              <CardTitle className="text-lg">情報の追加</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>画像や地図リンクも追加して、詳細な旅行計画を作成できます</CardDescription>
            </CardContent>
          </Card>
        </div>

        {/* 使い方 */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-center text-2xl">使い方</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-6 text-center">
              <div>
                <div className="w-12 h-12 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-3 text-xl font-bold">
                  1
                </div>
                <h3 className="font-semibold mb-2">作成</h3>
                <p className="text-sm text-muted-foreground">旅行のタイトル、日程、スケジュールを入力して作成</p>
              </div>
              <div>
                <div className="w-12 h-12 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-3 text-xl font-bold">
                  2
                </div>
                <h3 className="font-semibold mb-2">共有</h3>
                <p className="text-sm text-muted-foreground">生成されたURLをコピーして友達や家族に共有</p>
              </div>
              <div>
                <div className="w-12 h-12 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-3 text-xl font-bold">
                  3
                </div>
                <h3 className="font-semibold mb-2">確認</h3>
                <p className="text-sm text-muted-foreground">旅行当日はスマホから簡単にスケジュールを確認</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
