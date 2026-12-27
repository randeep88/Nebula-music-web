"use client"

import { Suspense } from "react"
import { SearchContent } from "./[query]/[type]/page"

const SearchPage = () => (
  <Suspense fallback={null}>
    <SearchContent />
  </Suspense>
)

export default SearchPage
