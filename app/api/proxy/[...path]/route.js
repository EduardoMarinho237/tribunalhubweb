import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/config'

export const dynamic = 'force-dynamic'

function buildTargetUrl(API_URL, pathSegments, searchParams) {
  const base = API_URL.replace(/\/$/, '')
  const path = Array.isArray(pathSegments) ? pathSegments.join('/') : ''
  const url = new URL(`${base}/${path}`)
  // Preserve query string
  for (const [key, value] of searchParams.entries()) {
    url.searchParams.append(key, value)
  }
  return url.toString()
}

async function proxy(request, context) {
  const API_URL = process.env.API_URL || 'http://localhost:8081'
  const { params } = context
  const pathSegments = params?.path || []
  const targetUrl = buildTargetUrl(API_URL, pathSegments, new URL(request.url).searchParams)

  const session = await getServerSession(authOptions)
  const headers = new Headers(request.headers)

  // Remove hop-by-hop headers
  headers.delete('host')
  headers.delete('connection')
  headers.delete('content-length')

  // Inject Authorization header from session if available
  if (session?.accessToken && !headers.get('authorization')) {
    headers.set('authorization', `Bearer ${session.accessToken}`)
  }

  const init = {
    method: request.method,
    headers,
    // Pass body only for methods that support it
    body: ['GET', 'HEAD'].includes(request.method) ? undefined : await request.arrayBuffer(),
    // Forward redirects as is
    redirect: 'follow',
  }

  try {
    const res = await fetch(targetUrl, init)

    // Stream response back to client, preserving status and headers
    const responseHeaders = new Headers(res.headers)
    // Security hardening: do not leak server headers
    responseHeaders.delete('server')
    responseHeaders.delete('x-powered-by')

    return new NextResponse(res.body, {
      status: res.status,
      headers: responseHeaders,
    })
  } catch (err) {
    return NextResponse.json(
      { error: 'Proxy error', message: err?.message || 'Unknown error' },
      { status: 502 }
    )
  }
}

export async function GET(request, context) {
  return proxy(request, context)
}

export async function POST(request, context) {
  return proxy(request, context)
}

export async function PUT(request, context) {
  return proxy(request, context)
}

export async function PATCH(request, context) {
  return proxy(request, context)
}

export async function DELETE(request, context) {
  return proxy(request, context)
}
