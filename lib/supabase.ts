import { createClient } from "@supabase/supabase-js"
import type { SupabaseClient } from "@supabase/supabase-js"

let supabaseClient: SupabaseClient | undefined

// クライアントサイドで使用するSupabaseクライアントを返す関数
export function getClientSupabase(): SupabaseClient | null {
  // Return type changed to allow null
  if (!supabaseClient) {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

    if (!supabaseUrl || !supabaseAnonKey) {
      console.error(
        "Supabase environment variables (NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY) are not set. Supabase client cannot be initialized.",
      )
      return null // Return null if variables are missing
    }
    supabaseClient = createClient(supabaseUrl, supabaseAnonKey)
  }
  return supabaseClient
}

// サーバーサイドで使用するSupabaseクライアントを返す関数
export function createServerClient() {
  // 環境変数 SUPABASE_SERVICE_ROLE_KEY はサーバーサイドでのみ使用
  // クライアントサイドに公開されないように注意
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required for server client.")
  }
  return createClient(supabaseUrl, serviceRoleKey, {
    global: {
      fetch: (url, options = {}) => {
        return fetch(url, {
          ...options,
          cache: "no-store",
        })
      },
    },
  })
}
