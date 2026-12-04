import { getSessionCookie } from 'better-auth/cookies';
import { NextResponse, type NextRequest } from 'next/server';

import { auth } from '@/lib/auth/auth';
import { can } from '@/lib/domain/permissions';
import { getProductForAdmin, getPublishedProduct } from '@/lib/services/catalog';
import { findMembership } from '@/lib/services/companies';
import { getEmployee } from '@/lib/services/employees';
import { getPurchasablePlan } from '@/lib/services/orders';
import { getPoolDetail } from '@/lib/services/pool-queries';
import { isUuid } from '@/lib/validation/ids';

const PRODUCT_PATH = /^\/products\/([^/]+)$/;
const PURCHASE_PATH = /^\/dashboard\/purchase\/([^/]+)$/;
const ADMIN_PRODUCT_PATH = /^\/admin\/products\/([^/]+)$/;
const COMPANY_PATH = /^\/dashboard\/companies\/([^/]+)(?:\/|$)/;
const EMPLOYEE_PATH = /^\/dashboard\/companies\/[^/]+\/employees\/([^/]+)$/;
const POOL_PATH = /^\/dashboard\/companies\/[^/]+\/licenses\/([^/]+)$/;

const NOT_FOUND_PATH = '/__not-found';

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isPageLoad = request.method === 'GET' || request.method === 'HEAD';

  const slug = PRODUCT_PATH.exec(pathname)?.[1];
  if (slug) return isPageLoad ? found(request, await getPublishedProduct(slug)) : NextResponse.next();

  if (!getSessionCookie(request)) return redirectToLogin(request);

  const companyId = COMPANY_PATH.exec(pathname)?.[1];
  const planId = PURCHASE_PATH.exec(pathname)?.[1];
  const isAdmin = pathname === '/admin' || pathname.startsWith('/admin/');
  if (!isAdmin && !planId && (!companyId || companyId === 'new')) return NextResponse.next();

  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) return redirectToLogin(request);

  if (planId) {
    return isPageLoad ? found(request, isUuid(planId) && (await getPurchasablePlan(planId))) : NextResponse.next();
  }

  if (isAdmin) {
    if (!session.user.isPlatformAdmin) return notFound(request);
    const productId = ADMIN_PRODUCT_PATH.exec(pathname)?.[1];
    if (!isPageLoad || !productId || productId === 'new') return NextResponse.next();
    return found(request, isUuid(productId) && (await getProductForAdmin(productId)));
  }

  const membership = isUuid(companyId!) ? await findMembership(companyId!, session.user.id) : null;
  if (!membership) return notFound(request);
  if (!isPageLoad) return NextResponse.next();

  const employeeId = EMPLOYEE_PATH.exec(pathname)?.[1];
  if (employeeId && can(membership.role, 'employees.view')) {
    return found(request, isUuid(employeeId) && (await getEmployee(companyId!, employeeId)));
  }
  const productId = POOL_PATH.exec(pathname)?.[1];
  if (productId && can(membership.role, 'licenses.view')) {
    return found(request, isUuid(productId) && (await getPoolDetail(companyId!, productId)));
  }
  return NextResponse.next();
}

function found(request: NextRequest, resource: unknown) {
  return resource ? NextResponse.next() : notFound(request);
}

function notFound(request: NextRequest) {
  return NextResponse.rewrite(new URL(NOT_FOUND_PATH, request.url));
}

function redirectToLogin(request: NextRequest) {
  const loginUrl = new URL('/login', request.url);
  loginUrl.searchParams.set('next', request.nextUrl.pathname + request.nextUrl.search);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ['/dashboard/:path*', '/admin/:path*', '/products/:slug'],
};
