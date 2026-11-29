import type { ExamItem } from "@contract/routes"
import type { ReactNode } from "react"
import { Text, View } from "@tarojs/components"
import { useMemo, useState } from "react"
import Scroll from "@/components/common/scroll"
import Main from "@/components/layout/main"
import Page from "@/components/layout/page"
import Popup from "@/components/modal/popup"
import { useTermSelection } from "@/hooks/semester"
import TermPicker from "@/pages/tools/components/term"
import Detail from "@/pages/tools/exam/components/detail"
import Row from "@/pages/tools/exam/components/row"
import { useExams } from "@/pages/tools/exam/hooks/list"
import { groupsOf } from "@/pages/tools/exam/model/exam"
import { nowOf } from "@/utils/date"

/** 考试安排 */
export default function Exam(): ReactNode {
  const selection = useTermSelection()

  const { list, loading, refreshing, refresh } = useExams(selection.term)
  const pending = selection.loading || loading
  const now = nowOf()
  const groups = useMemo(() => groupsOf(list), [list])
  const [selected, setSelected] = useState<ExamItem | null>(null)

  return (
    <Page title="考试安排">
      <Main>
        <View className="pt-1r pb-2">
          <TermPicker
            terms={selection.terms}
            term={selection.term}
            onChange={selection.selectTerm}
            disabled={selection.loading || selection.terms.length === 0}
          />
        </View>

        <Scroll refresh refreshing={refreshing} onRefresh={refresh}>
          <View className="flex flex-col gap-3 py-1r">
            {pending && groups.length === 0 && <Text className="py-8r text-center text-sm text-soft">加载中</Text>}
            {!pending && groups.length === 0 && (
              <Text className="py-8r text-center text-sm text-soft">本学期暂无考试安排</Text>
            )}
            {groups.map(group => (
              <View key={group.key} className="flex flex-col gap-1">
                <Text className="px-1 text-xs text-soft">{group.label}</Text>
                {group.items.map(item => (
                  <Row
                    key={`${item.customizeId ?? item.courseId ?? item.courseName}-${item.startTime ?? ""}`}
                    item={item}
                    now={now}
                    onSelect={setSelected}
                  />
                ))}
              </View>
            ))}
          </View>
        </Scroll>

        <Popup visible={selected !== null} title={selected?.courseName} onClose={() => setSelected(null)} className="p-1r">
          {selected && <Detail item={selected} now={now} />}
        </Popup>
      </Main>
    </Page>
  )
}
