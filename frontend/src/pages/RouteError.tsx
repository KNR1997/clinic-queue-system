import { Button, Result } from 'antd'
import { isRouteErrorResponse, useRouteError } from 'react-router'

/** Rendered by the router when a route throws while rendering or loading. */
export function RouteError() {
  const error = useRouteError()
  const subTitle = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : error instanceof Error
      ? error.message
      : 'Unexpected error'

  return (
    <Result
      status="error"
      title="Something went wrong"
      subTitle={subTitle}
      extra={
        <Button type="primary" onClick={() => window.location.assign('/')}>
          Reload app
        </Button>
      }
    />
  )
}
