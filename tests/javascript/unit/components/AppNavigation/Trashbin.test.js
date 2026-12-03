/**
 * SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */
import Trashbin from '@/components/AppNavigation/CalendarList/Trashbin.vue'

describe('components/AppNavigation/CalendarList/Trashbin', () => {
	const writable = { canDelete: true, canRestore: true }
	const readOnly = { canDelete: false, canRestore: false }
	const unknownCalendar = { canDelete: undefined, canRestore: undefined }
	const deleteOnly = { canDelete: true, canRestore: false }
	const restoreOnly = { canDelete: false, canRestore: true }

	/**
	 * Compute the footer state for the given trash bin items.
	 *
	 * @param {Array} items Formatted trash bin items
	 * @return {object} Footer state
	 */
	function getFooterState(items) {
		const vm = { items }

		return {
			canEmpty: Trashbin.computed.hasDeletableItems.call(vm),
			showReadOnlyHint: Trashbin.computed.hasReadOnlyItems.call(vm),
		}
	}

	it.each([
		['only writable items', [writable, writable], { canEmpty: true, showReadOnlyHint: false }],
		['only read-only items', [readOnly, readOnly], { canEmpty: false, showReadOnlyHint: true }],
		['items of an unknown calendar', [unknownCalendar], { canEmpty: false, showReadOnlyHint: true }],
		['writable and read-only items', [readOnly, writable], { canEmpty: true, showReadOnlyHint: true }],
		['items that can only be deleted', [deleteOnly], { canEmpty: true, showReadOnlyHint: false }],
		['items that can only be restored', [restoreOnly], { canEmpty: false, showReadOnlyHint: false }],
	])('footer for %s', (_, items, expected) => {
		expect(getFooterState(items)).toEqual(expected)
	})
})
