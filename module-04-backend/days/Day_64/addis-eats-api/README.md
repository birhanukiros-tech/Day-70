## Day 64 — Image Upload & Processing

### Features
- Protected restaurant and dish image upload endpoints.
- Role-based access control for upload operations.
- Maximum image size: 2 MB.
- Validates actual image content using magic bytes.
- Supports JPEG, PNG, and WebP formats.
- Generates UUID-based filenames to prevent filename collisions and exposure of user filenames.
- Processes images using Sharp and converts them to WebP.
- Generates thumbnails.
- Strips metadata, including EXIF/GPS metadata, during image processing.
- Stores image and thumbnail keys in restaurant and dish records.
- Cleans up previous image and thumbnail files when images are replaced.

### Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/v1/restaurants/:id/image` | Upload or replace a restaurant image |
| POST | `/api/v1/dishes/:id/image` | Upload or replace a dish image |

### Image Storage

Images are stored locally:

- `uploads/restaurants/:id/`
- `uploads/restaurants/:id/thumbnails/`
- `uploads/dishes/:id/`
- `uploads/dishes/:id/thumbnails/`

### Validation
- Rejects unsupported or invalid image files.
- Rejects files exceeding 2 MB.
- Uses generated UUID filenames.
- Processes images into WebP format.
- Generates separate thumbnails.

### Testing
- Successfully uploaded a valid restaurant image (201 Created).
- Invalid PHP file rejected (422 Unprocessable Entity).
- Verified generated UUID filenames.
- Successfully replaced a restaurant image.
- Verified old image and thumbnail cleanup.
- Verified main image and thumbnail storage.

### Security
- JWT authentication.
- Role-based authorization.
- Magic-byte image validation.
- File size restrictions.
- Generated filenames.
- Image processing with metadata removal.
