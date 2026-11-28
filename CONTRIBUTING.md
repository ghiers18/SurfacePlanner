# Contributing to Surface Planner

Thank you for your interest in contributing to the Surface Planner project!

## Project Structure

This is a monorepo containing two main applications:

1. **poc/** - The Proof of Concept web application (React, TypeScript, Vite)
2. **kmp-app/** - The Kotlin Multiplatform Mobile application (Android/iOS)

## Development Setup

### For POC (Web Application)
1. Navigate to the poc directory:
   ```bash
   cd poc
   ```

2. Install dependencies:
   ```bash
   pnpm install
   ```

3. Start development server:
   ```bash
   pnpm run dev
   ```

4. Build for production:
   ```bash
   pnpm run build
   ```

### For KMP App (Mobile Application)
1. Open the `kmp-app` directory in Android Studio or IntelliJ IDEA
2. The project should automatically sync with Gradle
3. Build and run on Android/iOS emulators or devices

## Code Style Guidelines

### POC (Web Application)
- Follow TypeScript best practices
- Use Material UI (MUI) for styling
- Write unit tests with Vitest
- Follow React component structure conventions

### KMP App (Mobile Application)
- Follow Kotlin coding conventions
- Use Compose Multiplatform UI components
- Implement proper dependency injection with Koin
- Follow Android and iOS platform guidelines

## Testing

### POC Tests
- Unit tests in `src/**/*test.tsx`
- Integration tests where appropriate
- Run with: `pnpm run test`

### KMP App Tests
- Unit tests in `composeApp/src/commonTest`
- Run with Gradle: `./gradlew :composeApp:check`

## Submitting Changes

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Write tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

## License

By contributing, you agree that your contributions will be licensed under the MIT License.