import type { ExperimentGradeItem } from "@contract/routes"
import type { ReactNode } from "react"
import { Text, View } from "@tarojs/components"
import { useState } from "react"
import Scroll from "@/components/common/scroll"
import Main from "@/components/layout/main"
import Page from "@/components/layout/page"
import Popup from "@/components/modal/popup"
import { useTermSelection } from "@/hooks/semester"
import Rebind from "@/pages/tools/components/rebind"
import TermPicker from "@/pages/tools/components/term"
import Detail from "@/pages/tools/experiment-grade/components/detail"
import Row from "@/pages/tools/experiment-grade/components/row"
import Summary from "@/pages/tools/experiment-grade/components/summary"
import { useExperimentGrade } from "@/pages/tools/experiment-grade/hooks/grade"

/** 实验成绩 */
export default function ExperimentGrade(): ReactNode {
  const selection = useTermSelection()

  const { grade, loading, refreshing, rebind, refresh } = useExperimentGrade(selection.term)
  const [dismissed, setDismissed] = useState(false)
  const [selected, setSelected] = useState<ExperimentGradeItem | null>(null)

  return (
    <Page title="实验成绩">
      <Main>
        <View className="pt-1r pb-2">
          <TermPicker
            terms={selection.terms}
            term={selection.term}
            onChange={selection.selectTerm}
            disabled={!selection.term}
          />
        </View>

        <Scroll refresh refreshing={refreshing} onRefresh={refresh}>
          <View className="flex flex-col gap-3 pb-1r">
            {grade && <Summary grade={grade} />}

            {loading && !grade && <Text className="py-8r text-center text-sm text-soft">加载中</Text>}
            {!loading && rebind && (
              <Text className="py-8r text-center text-sm text-soft">大物实验平台需要重新绑定</Text>
            )}
            {!loading && !rebind && (!grade || grade.labs.length === 0) && (
              <Text className="py-8r text-center text-sm text-soft">本学期暂无实验成绩</Text>
            )}
            {grade?.labs.map(item => <Row key={item.name} item={item} onSelect={setSelected} />)}
          </View>
        </Scroll>

        <Popup visible={selected !== null} title={selected?.name} onClose={() => setSelected(null)} className="p-1r">
          {selected && <Detail item={selected} />}
        </Popup>

        <Rebind visible={rebind && !dismissed} onClose={() => setDismissed(true)} />
      </Main>
    </Page>
  )
}
