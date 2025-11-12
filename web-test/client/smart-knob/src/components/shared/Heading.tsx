import React from 'react'
import './Heading.css'

export interface HeadingProps extends React.HTMLAttributes<HTMLHeadingElement> {
  level?: 1 | 2 | 3 | 4 | 5 | 6
  children: React.ReactNode
  withChevron?: boolean
}

export const Heading: React.FC<HeadingProps> = ({
  level = 2,
  children,
  withChevron = false,
  className = '',
  ...props
}) => {
  const classes = [
    'heading',
    `heading-${level}`,
    withChevron ? 'heading-with-chevron' : '',
    className
  ].filter(Boolean).join(' ')

  const Tag = `h${level}` as keyof JSX.IntrinsicElements

  return (
    <Tag className={classes} {...props}>
      {withChevron && <span className="heading-chevron">▶</span>}
      {children}
    </Tag>
  )
}

