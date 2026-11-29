import type { ReactNode } from "react"
import { Text, View } from "@tarojs/components"
import Card from "@/components/common/card"
import Icon from "@/components/common/icon"
import Skeleton from "@/components/common/skeleton"
import { ENTRY_TINT } from "@/config/entry"
import { PAGE } from "@/config/page"
import { BADGE_BG } from "@/config/theme"
import { useSemester } from "@/hooks/semester"
import { useGrade } from "@/pages/home/hooks/grade"
import { navigateTo } from "@/utils/navigate"

/** 成绩查询 */
export default function Grade(): ReactNode {
  const semester = useSemester()

  const { count, loading } = useGrade(semester.current ?? undefined)
  const { icon, color } = ENTRY_TINT.grade

  return (
    <Card
      className="flex flex-1 items-center gap-2 border border-default p-3"
      onClick={() => navigateTo(PAGE.tools.grade)}
    >
      <View className={`flex h-4h w-4h shrink-0 items-center justify-center rounded-lg ${BADGE_BG[color]}`}>
        <Icon icon={icon} color={color} className="h-2h w-2h" />
      </View>
      <View className="flex flex-col gap-1">
        <Text className="text-sm text-strong">成绩查询</Text>
        {loading || semester.loading || count === undefined
          ? <Skeleton className="h-2 w-6r bg-ink-line" />
          : (
              <Text className="text-xs text-soft">
                {count > 0
                  ? `${count} 门成绩已出炉`
                  : "本学期暂无成绩"}
              </Text>
            )}
      </View>
    </Card>
  )
}
