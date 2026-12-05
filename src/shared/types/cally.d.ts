import type { CalendarDate, CalendarDateProps, CalendarMonth, CalendarMonthProps } from 'cally'
import type { HTMLAttributes, RefAttributes } from 'react'

type ReactCustomElement<Element extends HTMLElement, Props> =
    HTMLAttributes<Element> & RefAttributes<Element> & Omit<Props, keyof HTMLAttributes<Element>>

declare module 'react' {
    namespace JSX {
        interface IntrinsicElements {
            'calendar-date': ReactCustomElement<InstanceType<typeof CalendarDate>, CalendarDateProps>
            'calendar-month': ReactCustomElement<InstanceType<typeof CalendarMonth>, CalendarMonthProps>
        }
    }
}
