"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Plus, Trash2, Upload } from "lucide-react"
import { format } from "date-fns"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Home } from "lucide-react"
import { getClientSupabase } from "@/lib/supabase"
import { v4 as uuidv4 } from "uuid"

interface ScheduleItem {
  id: string
  date: string
  time: string
  title: string
  content: string
  image_url: string
  external_url: string
  map_url: string
}

export default function CreatePage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<{ [key: string]: string }>({})
  const [title, setTitle] = useState("")
  const [startDate, setStartDate] = useState<Date>()
  const [endDate, setEndDate] = useState<Date>()
  const [password, setPassword] = useState("")
  const [description, setDescription] = useState("")
  const [useNativeDateInputs, setUseNativeDateInputs] = useState(false)
  const [scheduleItems, setScheduleItems] = useState<ScheduleItem[]>([
    {
      id: uuidv4(),
      date: "",
      time: "",
      title: "",
      content: "",
      image_url: "",
      external_url: "",
      map_url: "",
    },
  ])

  const addScheduleItem = () => {
    setScheduleItems([
      ...scheduleItems,
      {
        id: uuidv4(),
        date: "",
        time: "",
        title: "",
        content: "",
        image_url: "",
        external_url: "",
        map_url: "",
      },
    ])
  }

  const removeScheduleItem = (id: string) => {
    setScheduleItems(scheduleItems.filter((item) => item.id !== id))
  }

  const updateScheduleItem = (id: string, field: string, value: string) => {
    setScheduleItems(scheduleItems.map((item) => (item.id === id ? { ...item, [field]: value } : item)))
  }

  const uploadImage = async (file: File, itemId: string) => {
    try {
      if (file.size > 5 * 1024 * 1024) {
        alert("ファイルサイズが大きすぎます。5MB以下の画像を選択してください。")
        return
      }

      const supabase = getClientSupabase()
      if (!supabase) {
        alert("画像のアップロードができません。")
        return
      }

      const fileExt = file.name.split(".").pop()
      const fileName = `${uuidv4()}.${fileExt}`
      const filePath = `itinerary-images/${fileName}`

      const { data, error } = await supabase.storage.from("images").upload(filePath, file)

      if (error) {
        console.error("Storage upload error:", error)
        alert("画像のアップロードに失敗しました。")
        return
      }

      const {
        data: { publicUrl },
      } = supabase.storage.from("images").getPublicUrl(filePath)

      updateScheduleItem(itemId, "image_url", publicUrl)
    } catch (error) {
      console.error("Error uploading image:", error)
      alert("画像のアップロードに失敗しました。")
    }
  }

  const validateDates = () => {
    const newErrors: { [key: string]: string } = {}

    if (startDate && endDate && startDate >= endDate) {
      newErrors.dateRange = "終了日は開始日より後の日付を選択してください"
    }

    if (startDate && endDate) {
      scheduleItems.forEach((item, index) => {
        if (item.date) {
          const planDate = new Date(item.date)
          if (planDate < startDate || planDate > endDate) {
            newErrors[`plan_${index}`] = "プランの日付は旅行期間内で設定してください"
          }
        }
      })
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!title.trim()) {
      alert("旅行タイトルを入力してください")
      return
    }

    if (!startDate) {
      alert("出発日を選択してください")
      return
    }

    if (!endDate) {
      alert("終了日を選択してください")
      return
    }

    if (!password.trim()) {
      alert("編集用パスワードを入力してください")
      return
    }

    if (!validateDates()) {
      alert("日付の設定に問題があります。エラーメッセージを確認してください。")
      return
    }

    const invalidPlanDates = scheduleItems.filter((item, index) => {
      if (item.date) {
        const planDate = new Date(item.date)
        return planDate < startDate || planDate > endDate
      }
      return false
    })

    if (invalidPlanDates.length > 0) {
      alert("プランの日付は旅行期間内で設定してください")
      return
    }

    setLoading(true)
    try {
      const supabase = getClientSupabase()
      if (!supabase) {
        alert("しおりを作成できません。")
        setLoading(false)
        return
      }
      const { data: itinerary, error: itineraryError } = await supabase
        .from("itineraries")
        .insert({
          title,
          start_date: format(startDate, "yyyy-MM-dd"),
          end_date: format(endDate, "yyyy-MM-dd"),
          edit_password: password,
          description,
        })
        .select()
        .single()

      if (itineraryError) throw itineraryError

      console.log("[v0] All schedule items:", scheduleItems)
      const validScheduleItems = scheduleItems.filter((item) => item.title.trim() || item.date || item.content.trim())
      console.log("[v0] Valid schedule items to save:", validScheduleItems)

      if (validScheduleItems.length > 0) {
        const itemsToInsert = validScheduleItems.map((item) => ({
          itinerary_id: itinerary.id,
          date: item.date,
          time: item.time || null,
          title: item.title || "無題のプラン",
          content: item.content || null,
          image_url: item.image_url || null,
          external_url: item.external_url || null,
          map_url: item.map_url || null,
        }))

        console.log("[v0] Items to insert into database:", itemsToInsert)

        const { data: insertedItems, error: scheduleError } = await supabase
          .from("schedule_items")
          .insert(itemsToInsert)
          .select()

        console.log("[v0] Inserted items result:", insertedItems)
        if (scheduleError) {
          console.error("[v0] Schedule insert error:", scheduleError)
          throw scheduleError
        }
      }

      router.push(`/itinerary/${itinerary.id}`)
    } catch (error) {
      console.error("Error creating itinerary:", error)
      alert("作成に失敗しました")
    } finally {
      setLoading(false)
    }
  }

  const updateScheduleItemWithValidation = (id: string, field: string, value: string) => {
    updateScheduleItem(id, field, value)
    if (field === "date") {
      setTimeout(() => validateDates(), 100)
    }
  }

  const handleNativeDateChange = (value: string, setter: (date: Date | undefined) => void) => {
    if (value) {
      setter(new Date(value))
    } else {
      setter(undefined)
    }
    setTimeout(() => validateDates(), 100)
  }

  const formatDateForInput = (date: Date | undefined) => {
    if (!date) return ""
    return format(date, "yyyy-MM-dd")
  }

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl text-center">新しい旅のしおりを作成</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-4">
                <div>
                  <Label htmlFor="title">旅行タイトル *</Label>
                  <Input
                    id="title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="例：沖縄旅行 2024"
                    required
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label>出発日 *</Label>
                    <Input
                      type="date"
                      value={formatDateForInput(startDate)}
                      onChange={(e) => handleNativeDateChange(e.target.value, setStartDate)}
                      className="w-full"
                      required
                    />
                  </div>

                  <div>
                    <Label>終了日 *</Label>
                    <Input
                      type="date"
                      value={formatDateForInput(endDate)}
                      onChange={(e) => handleNativeDateChange(e.target.value, setEndDate)}
                      className="w-full"
                      required
                    />
                  </div>
                </div>

                {errors.dateRange && <div className="text-red-500 text-sm">{errors.dateRange}</div>}

                <div>
                  <Label htmlFor="password">編集用パスワード *</Label>
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="編集時に必要なパスワード"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="description">概要・注意事項</Label>
                  <Textarea
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="持ち物、注意事項など"
                    rows={3}
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">スケジュール</h3>
                  <Button type="button" onClick={addScheduleItem} variant="outline" size="sm">
                    <Plus className="w-4 h-4 mr-2" />
                    プラン追加
                  </Button>
                </div>

                {scheduleItems.map((item, index) => (
                  <Card key={item.id} className="p-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-muted-foreground">プラン {index + 1}</span>
                        {scheduleItems.length > 1 && (
                          <Button type="button" onClick={() => removeScheduleItem(item.id)} variant="ghost" size="sm">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        )}
                      </div>

                      <div className="grid md:grid-cols-3 gap-3">
                        <div>
                          <Label>日付</Label>
                          <Input
                            type="date"
                            value={item.date}
                            onChange={(e) => updateScheduleItemWithValidation(item.id, "date", e.target.value)}
                            className="w-full"
                          />
                          {errors[`plan_${index}`] && (
                            <div className="text-red-500 text-xs mt-1">{errors[`plan_${index}`]}</div>
                          )}
                        </div>
                        <div>
                          <Label>時間</Label>
                          <Input
                            type="time"
                            value={item.time}
                            onChange={(e) => updateScheduleItem(item.id, "time", e.target.value)}
                          />
                        </div>
                        <div>
                          <Label>タイトル</Label>
                          <Input
                            value={item.title}
                            onChange={(e) => updateScheduleItem(item.id, "title", e.target.value)}
                            placeholder="例：ホテルチェックイン"
                          />
                        </div>
                      </div>

                      <div>
                        <Label>詳細</Label>
                        <Textarea
                          value={item.content}
                          onChange={(e) => updateScheduleItem(item.id, "content", e.target.value)}
                          placeholder="詳細な内容や備考"
                          rows={2}
                        />
                      </div>

                      <div className="grid md:grid-cols-3 gap-3">
                        <div>
                          <Label>画像</Label>
                          <div className="flex items-center gap-2">
                            <Input
                              type="file"
                              accept="image/*"
                              onChange={(e) => {
                                const file = e.target.files?.[0]
                                if (file) uploadImage(file, item.id)
                              }}
                              className="hidden"
                              id={`image-${item.id}`}
                            />
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => document.getElementById(`image-${item.id}`)?.click()}
                            >
                              <Upload className="w-4 h-4 mr-2" />
                              アップロード
                            </Button>
                          </div>
                          {item.image_url && (
                            <img
                              src={item.image_url || "/placeholder.svg"}
                              alt="Preview"
                              className="mt-2 w-20 h-20 object-cover rounded"
                            />
                          )}
                        </div>

                        <div>
                          <Label>外部リンク</Label>
                          <Input
                            value={item.external_url}
                            onChange={(e) => updateScheduleItem(item.id, "external_url", e.target.value)}
                            placeholder="https://..."
                          />
                        </div>

                        <div>
                          <Label>Google Mapリンク</Label>
                          <Input
                            value={item.map_url}
                            onChange={(e) => updateScheduleItem(item.id, "map_url", e.target.value)}
                            placeholder="Google Mapのリンク"
                          />
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "作成中..." : "保存して共有URLを発行"}
              </Button>
              <div className="mt-8 text-center">
                <Link href="/">
                  <Button variant="outline" className="flex items-center gap-2 mx-auto bg-transparent">
                    <Home className="w-4 h-4" />
                    ホームに戻る
                  </Button>
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
