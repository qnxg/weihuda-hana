import type { SemesterGetData, TermInfo } from "@contract/routes"
import { useMemo, useState } from "react"
import { api } from "@/apis"
import { QUERY_KEY } from "@/config/query"
import { useQuery } from "@/hooks/query"
import { sortTerms, yearsOf } from "@/utils/term"

export interface SemesterState {
  /** 原始数据 */
  data: SemesterGetData | undefined
  /** 当前学期 */
  current: TermInfo | null
  /** 全部学期, 按开始日期升序 */
  terms: TermInfo[]
  /** 学年, 从新到旧 */
  years: number[]
  /** 是否加载中 */
  loading: boolean
}

/** 学期, 全应用共用同一份查询 */
export function useSemester(): SemesterState {
  const query = useQuery({
    queryKey: QUERY_KEY.semester.get,
    queryFn: ({ signal }) => api.semester.get(signal),
  })

  const terms = useMemo(() => sortTerms(query.data?.list ?? []), [query.data])
  const years = useMemo(() => yearsOf(terms), [terms])

  return {
    data: query.data,
    current: query.data?.current ?? null,
    terms,
    years,
    loading: query.isPending,
  }
}

export interface TermSelection extends SemesterState {
  /** 选中学期, 未手动选择时跟随当前学期 */
  term: TermInfo | null
  /** 选择学期 */
  selectTerm: (term: TermInfo) => void
}

/** 学期选择, 未手动选择时跟随当前学期 */
export function useTermSelection(): TermSelection {
  const semester = useSemester()
  const [termState, setTermState] = useState<TermInfo | null>(null)

  return {
    ...semester,
    term: termState ?? semester.current,
    selectTerm: setTermState,
  }
}
