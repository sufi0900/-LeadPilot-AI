# n8n Webhook Contract

LeadPilot sends a `POST` request to `N8N_WEBHOOK_URL` with:

```http
Content-Type: application/json
X-LeadPilot-Secret: <N8N_WEBHOOK_SECRET>
```

## Events

### Qualified lead

```json
{
  "event": "lead.qualified",
  "occurredAt": "2026-08-24T12:00:00.000Z",
  "data": {
    "id": "uuid",
    "name": "Example Name",
    "email": "lead@example.com",
    "score": 82,
    "recommendedService": "Corporate Training"
  }
}
```

### Appointment created

```json
{
  "event": "appointment.created",
  "occurredAt": "2026-08-24T12:00:00.000Z",
  "data": {
    "lead": { "id": "uuid", "name": "Example Name" },
    "appointment": {
      "id": "uuid",
      "startsAt": "2026-08-26T06:00:00.000Z",
      "timezone": "Asia/Karachi",
      "status": "confirmed"
    }
  }
}
```

### Human handoff

```json
{
  "event": "lead.handoff",
  "occurredAt": "2026-08-24T12:00:00.000Z",
  "data": {
    "lead": { "id": "uuid" },
    "priority": "urgent",
    "reason": "Sensitive inquiry"
  }
}
```

## Recommended n8n flow

1. Webhook trigger.
2. Reject requests whose secret header does not match.
3. Switch on `event`.
4. For `lead.qualified`, notify the sales channel and create/update the external CRM record.
5. For `appointment.created`, create the Google Calendar event and send confirmation.
6. For `lead.handoff`, notify a human immediately according to priority.
7. Log an idempotency key such as `event + data.id + occurredAt` before performing external writes.
