import type { GradeItem, RankGetQueries } from "@contract/routes"
import type { ReactNode } from "react"
import { Text, View } from "@tarojs/components"
import { useMemo, useState } from "react"
import { api } from "@/apis"
import Button from "@/components/common/button"
import Scroll from "@/components/common/scroll"
import Main from "@/components/layout/main"
import Page from "@/components/layout/page"
import Popup from "@/components/modal/popup"
import { PAGE } from "@/config/page"
import { QUERY_KEY } from "@/config/query"
import { useQuery } from "@/hooks/query"
import { useRank } from "@/hooks/rank"
import { useTermSelection } from "@/hooks/semester"
import TermPicker from "@/pages/tools/components/term"
import Detail from "@/pages/tools/grade/components/detail"
import Row from "@/pages/tools/grade/components/row"
import Summary from "@/pages/tools/grade/components/summary"
import { useGrade } from "@/pages/tools/grade/hooks/grade"
import { summaryOf } from "@/pages/tools/grade/model/grade"
import { navigateTo } from "@/utils/navigate"

/** 学业成绩 */
export default function Grade(): ReactNode {
  const selection = useTermSelection()

  const term = selection.term
  const { list, loading, refreshing, refresh } = useGrade(term)
  const [selected, setSelected] = useState<GradeItem | null>(null)

  const rankQueries = useMemo<RankGetQueries | null>(() => {
    if (!term)
      return null

    return {
      year: term.year,
      semester: term.semester === "winter"
        ? undefined
        : term.semester,
      range: "major",
      dataSource: "total",
      display: "max",
    }
  }, [term])

  const ranking = useRank(rankQueries)

  const detail = useQuery({
    queryKey: QUERY_KEY.grade.get(selected?.detailId ?? ""),
    queryFn: ({ signal }) => {
      if (!selected?.detailId)
        throw new Error("detailId required")

      return api.grade.get({ detailId: selected.detailId }, signal)
    },
    enabled: selected !== null && selected.detailId !== null,
  })

  return (
    <Page title="学业成绩">
      <Main>
        <View className="flex flex-col gap-2 pt-1r pb-2">
          <View className="flex items-center gap-2">
            <TermPicker
              className="flex-1"
              terms={selection.terms}
              term={selection.term}
              onChange={selection.selectTerm}
              disabled={!selection.term}
            />
            <Button
              variant="ghost"
              color="primary"
              className="shrink-0 px-1 py-0 text-xs"
              onClick={() => navigateTo(PAGE.tools.rank)}
            >
              <Text>查看排名</Text>
            </Button>
          </View>

          {!loading && list.length > 0 && (
            <Summary average={summaryOf(list).average} rank={ranking.rank} />
          )}
        </View>

        <Scroll refresh refreshing={refreshing} onRefresh={refresh}>
          <View className="flex flex-col gap-3 pb-1r">
            {loading && list.length === 0
              ? <Text className="py-8r text-center text-sm text-soft">加载中</Text>
              : list.length === 0
                ? <Text className="py-8r text-center text-sm text-soft">本学期暂无成绩</Text>
                : list.map(item => <Row key={item.courseId} item={item} onSelect={setSelected} />)}
          </View>
        </Scroll>

        <Popup visible={selected !== null} title={selected?.courseName} onClose={() => setSelected(null)} className="p-1r">
          {selected && <Detail item={selected} data={detail.data} loading={detail.isLoading} />}
        </Popup>
      </Main>
    </Page>
  )
}
