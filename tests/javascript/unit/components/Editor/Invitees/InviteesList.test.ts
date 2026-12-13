/**
 * SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import { createEvent, DateTimeValue, getParserManager } from '@nextcloud/calendar-js'
import { createPinia, setActivePinia } from 'pinia'
import InviteesList from '@/components/Editor/Invitees/InviteesList.vue'
import { mapEventComponentToEventObject } from '@/models/event.js'
import useCalendarObjectInstanceStore from '@/store/calendarObjectInstance.js'

const groups = ['mailto:First@group', 'mailto:Second@group', 'mailto:Third@group', 'mailto:Fourth@group']

/**
 * @param ics Serialized calendar data
 */
function parseCalendar(ics: string) {
	const parser = getParserManager().getParserForFileType('text/calendar')
	parser.parse(ics)
	return parser.getItemIterator().next().value
}

describe('components/Editor/Invitees/InviteesList', () => {
	it.each([
		{ name: 'a new attendee', groupCount: 1, directInvite: false, reopen: false },
		{ name: 'a directly invited attendee', groupCount: 1, directInvite: true, reopen: false },
		{ name: 'an attendee in two groups', groupCount: 2, directInvite: false, reopen: false },
		{ name: 'an attendee in three groups', groupCount: 3, directInvite: false, reopen: false },
		{ name: 'an attendee in four groups', groupCount: 4, directInvite: false, reopen: false },
		{ name: 'an attendee with saved group memberships', groupCount: 3, directInvite: false, reopen: true },
	])('serializes all group memberships for $name', ({ groupCount, directInvite, reopen }) => {
		setActivePinia(createPinia())
		const store = useCalendarObjectInstanceStore()
		const start = DateTimeValue.fromJSDate(new Date('2026-12-14T10:00:00Z'), true)
		const end = DateTimeValue.fromJSDate(new Date('2026-12-14T11:00:00Z'), true)
		const email = reopen ? 'mailto:invitee@example.com' : 'invitee@example.com'
		let calendar = createEvent(start, end)
		store.calendarObjectInstance = mapEventComponentToEventObject(calendar.getVObjectIterator().next().value)
		const addAttendee = (member?: string) => InviteesList.methods.addAttendee.call({
			calendarObjectInstance: store.calendarObjectInstance,
			calendarObjectInstanceStore: store,
			principalsStore: {},
			recentAttendees: [],
		}, { commonName: 'Invitee', email, calendarUserType: 'INDIVIDUAL', member })

		if (directInvite) {
			addAttendee()
		}
		for (const member of groups.slice(0, groupCount)) {
			if (reopen && member === groups[2]) {
				calendar = parseCalendar(calendar.toICS())
				store.calendarObjectInstance = mapEventComponentToEventObject(calendar.getVObjectIterator().next().value)
			}
			addAttendee(member)
		}

		const saved = parseCalendar(calendar.toICS()).getVObjectIterator().next().value
		const attendees = [...saved.getAttendeeIterator()]
		expect(attendees).toHaveLength(1)
		expect(attendees[0].email).toBe('mailto:invitee@example.com')
		expect([attendees[0].member].flat().sort()).toEqual(groups.slice(0, groupCount).sort())
	})
})
