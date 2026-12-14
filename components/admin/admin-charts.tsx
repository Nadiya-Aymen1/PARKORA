'use client'

import { Bar, BarChart, CartesianGrid, Line, LineChart, XAxis, YAxis } from 'recharts'
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart'
import { DEMO_CATEGORY_BREAKDOWN, DEMO_COMPLAINT_TREND } from '@/lib/demo-data'

const trendConfig = {
  submitted: { label: 'Submitted', color: 'var(--chart-2)' },
  resolved: { label: 'Resolved', color: 'var(--chart-1)' },
} satisfies ChartConfig

const categoryConfig = {
  count: { label: 'Complaints', color: 'var(--chart-1)' },
} satisfies ChartConfig

export function ComplaintTrendChart() {
  return (
    <ChartContainer config={trendConfig} className="aspect-auto h-64 w-full">
      <LineChart data={DEMO_COMPLAINT_TREND} margin={{ left: -16, right: 8, top: 8 }}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
        <YAxis tickLine={false} axisLine={false} width={40} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <Line dataKey="submitted" type="monotone" stroke="var(--color-submitted)" strokeWidth={2} dot={false} />
        <Line dataKey="resolved" type="monotone" stroke="var(--color-resolved)" strokeWidth={2} dot={false} />
      </LineChart>
    </ChartContainer>
  )
}

export function CategoryChart() {
  return (
    <ChartContainer config={categoryConfig} className="aspect-auto h-64 w-full">
      <BarChart data={DEMO_CATEGORY_BREAKDOWN} layout="vertical" margin={{ left: 8, right: 8 }}>
        <XAxis type="number" hide />
        <YAxis dataKey="category" type="category" tickLine={false} axisLine={false} width={80} />
        <ChartTooltip content={<ChartTooltipContent hideLabel />} />
        <Bar dataKey="count" fill="var(--color-count)" radius={6} />
      </BarChart>
    </ChartContainer>
  )
}
