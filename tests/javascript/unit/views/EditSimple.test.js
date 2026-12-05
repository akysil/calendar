/**
 * SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import { beforeEach, describe, expect, it, vi } from 'vitest'
import router from '@/router.js'

vi.mock('@nextcloud/initial-state', () => ({
	loadState: vi.fn().mockImplementation((app, key, fallback) => {
		if (key === 'initial_view') {
			return 'dayGridMonth'
		}

		if (key === 'skip_popover') {
			return false
		}

		return fallback ?? {}
	}),
}))

vi.mock('@/views/Calendar.vue', () => ({ default: { template: '<div/>' } }))
vi.mock('@/views/EditFull.vue', () => ({ default: { template: '<div/>' } }))
vi.mock('@/views/EditSimple.vue', () => ({ default: { template: '<div/>' } }))

const { default: EditSimple } = await vi.importActual('@/views/EditSimple.vue')

/**
 * Build an event component stub with the given time range.
 *
 * @param {boolean} isAllDay Whether the event is all-day
 * @param {number} start Start as unix time
 * @param {number} end End as unix time
 * @return {object}
 */
function eventComponentStub(isAllDay, start, end) {
	return {
		isAllDay: () => isAllDay,
		startDate: { getInUTC: () => ({ unixTime: start }) },
		endDate: { getInUTC: () => ({ unixTime: end }) },
	}
}

/**
 * Call showMore on a minimal editor for the current route.
 *
 * @param {object} overrides Properties to override
 * @return {Promise<void>}
 */
async function showMore(overrides) {
	const vm = {
		$route: router.currentRoute.value,
		$router: router,
		requiresActionOnRouteLeave: true,
		showMask: true,
		isVisible: true,
		...overrides,
	}

	EditSimple.methods.showMore.call(vm)
	await router.isReady()
	await new Promise((resolve) => setTimeout(resolve))
}

describe('views/EditSimple', () => {
	beforeEach(() => {
		window.innerWidth = 1920
	})

	it.each([
		[false, 1778580000, 1778583600, '0'],
		[true, 1778544000, 1778630400, '1'],
	])('opens the full editor for an event duplicated in the popover (all-day: %s)', async (isAllDay, start, end, allDay) => {
		await router.push('/dayGridMonth/2026-05-01/edit/popover/sourceObjectId/1778576400')

		await showMore({ isNew: true, eventComponent: eventComponentStub(isAllDay, start, end) })

		expect(router.currentRoute.value.name).toBe('NewFullView')
		expect(router.currentRoute.value.params).toEqual({
			view: 'dayGridMonth',
			firstDay: '2026-05-01',
			allDay,
			dtstart: String(start),
			dtend: String(end),
		})
	})

	it('keeps the selected time range when opening the full editor for a new event', async () => {
		await router.push('/dayGridMonth/2026-05-01/new/popover/0/1778580000/1778583600')

		await showMore({ isNew: true, eventComponent: eventComponentStub(false, 1778590000, 1778593600) })

		expect(router.currentRoute.value.path).toBe('/dayGridMonth/2026-05-01/new/full/0/1778580000/1778583600')
	})

	it('opens the full editor for an existing event', async () => {
		await router.push('/dayGridMonth/2026-05-01/edit/popover/sourceObjectId/1778576400')

		await showMore({ isNew: false })

		expect(router.currentRoute.value.path).toBe('/dayGridMonth/2026-05-01/edit/full/sourceObjectId/1778576400')
	})
})
