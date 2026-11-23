# Addis Eats API Standard

## 1. Resource Naming

API resources follow these naming rules:

- Use nouns instead of verbs.
- Use plural names for collections.
- Use lowercase, hyphen-separated resource names.
- Use resource IDs to identify individual resources.
- Use nesting only to express resource relationships, with a maximum of two levels.
- Do not include file extensions in API paths.
- Do not put filtering conditions or actions in resource names.
- Use query parameters for filtering and sorting.

## 2. API Versioning

The API uses URI versioning through NestJS.

- Versioning type: URI
- Default version: `1`
- API prefix: `/api`
- Versioned resource example: `/api/v1/restaurants`

Unversioned routes such as `/api/restaurants` are not part of the public API.

URI versioning was selected because the version is visible in the URL, making API versions easy to identify, test, and document.

## 3. HTTP Methods

| Method | Purpose |
|---|---|
| GET | Retrieve resources |
| POST | Create a resource |
| PATCH | Partially update a resource |
| PUT | Replace a complete resource |
| DELETE | Delete a resource |

POST requests that create resources return `201 Created` and a `Location` header pointing to the new resource.

DELETE requests return `204 No Content`. Repeating a deletion also returns `204`.

## 4. Response Shapes

Collection endpoints return a paginated response:

- `items`: returned resources
- `total`: total matching resources
- `limit`: maximum number of returned resources
- `offset`: number of resources skipped

Individual resource endpoints return the requested resource.

Creation endpoints return the created resource and its `Location` response header.

DELETE endpoints return an empty response.

## 5. Query Parameters

### Filtering

Use query parameters rather than creating separate routes for filters.

Examples:

- `?status=PENDING`
- `?area=Bole`
- `?area=Bole,Saris`
- `?status=PENDING,PREPARING`

### Sorting

Use `sort` to select sorting fields.

- `?sort=id` — ascending
- `?sort=-id` — descending
- `?sort=area,-id` — multiple sorting fields

The minus sign means descending order.

### Field Selection

Use `fields` to select which resource properties appear in a collection response.

Example:

`?fields=name,area`

### Pagination

- `limit`: maximum number of results
- `offset`: number of results to skip

Example:

`?limit=10&offset=0`

### Reserved Query Names

The reserved query parameter names are:

- `sort`
- `fields`
- `limit`
- `offset`
- `after`

These names must not be used as ordinary resource filters.
## 6. Status Codes

| Status | Meaning |
|---|---|
| 200 | Successful retrieval or update |
| 201 | Resource created |
| 204 | Successful deletion; no response body |
| 400 | Invalid request or validation failure |
| 404 | Requested resource not found |
| 409 | Request conflicts with the current resource state |
| 500 | Unexpected internal server error |

### Error Response Format

All errors use a consistent response structure:

- `statusCode`: HTTP status code
- `error`: HTTP error name
- `message`: Explanation of the error
- `path`: Request URL
- `timestamp`: Time the error occurred
- `requestId`: Request identifier from the `x-request-id` header, or null

Internal stack traces are not returned to clients.

## 7. Route Naming Audit

The current controllers expose these routes:

| Method | Route |
|---|---|
| GET | `/` |
| GET | `/dishes` |
| GET | `/dishes/:id` |
| POST | `/dishes` |
| GET | `/restaurants/:id/dishes` |
| GET | `/orders` |
| GET | `/orders/:id` |
| POST | `/orders` |
| DELETE | `/orders/:id` |
| GET | `/restaurants` |
| GET | `/restaurants/:id/orders` |
| GET | `/restaurants/:id` |
| POST | `/restaurants` |

The resource routes use plural nouns, IDs, and relationship-based nesting. The root route is the application health/welcome route and is not a resource collection.

No route renames were required in this audit.

## 8. Consistency

Collection endpoints support pagination and applicable filtering and sorting conventions.

The restaurants collection additionally supports field selection through the `fields` query parameter.

The API implementation and documentation must remain aligned.