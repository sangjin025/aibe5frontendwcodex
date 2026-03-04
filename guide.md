# 할 일 관리 앱 미션 가이드

## 🎯 미션 목표

Server Actions를 활용하여 실제 백엔드 API와 통신하는 할 일 관리 앱을 완성할 수 있다.

- Server Actions의 개념과 사용법 이해
- Form Actions를 통한 데이터 제출
- revalidatePath를 통한 데이터 갱신
- 에러 처리 및 사용자 피드백

---

## 📋 제공 사항

### 1. 프로젝트 구조

```
project/
├── backend/
│   ├── server.js          # Express 서버 (아래 참조)
│   └── package.json
└── frontend/
    └── src/
        ├── app/
        │   ├── page.tsx        # 메인 페이지
        │   ├── layout.tsx
        │   └── favicon.ico
        ├── components/
        │   ├── html/
        │   │   └── TodoEditor.tsx     # 할 일 작성 에디터
        │   ├── svg/
        │   │   └── (아이콘들)
        │   ├── TodoHeader.tsx         # 헤더 컴포넌트
        │   ├── TodoList.tsx           # 할 일 목록 래퍼
        │   ├── TodoListItem.tsx       # 개별 할 일 아이템
        │   └── TodoListItemEmpty.tsx  # 할 일이 없을 때 표시
        └── assets/
```

### 2. Backend API 명세

**Base URL:** `http://localhost:4000`

| Method | Endpoint            | Request Body                              | Response                          | 설명            |
| ------ | ------------------- | ----------------------------------------- | --------------------------------- | --------------- |
| GET    | `/`                 | -                                         | `{ ok: true, message: string }`   | 헬스 체크       |
| GET    | `/todos`            | -                                         | `{ data: Todo[] }`                | 할 일 목록 조회 |
| POST   | `/todos`            | `{ title: string }`                       | `{ message: string, data: Todo }` | 할 일 등록      |
| PUT    | `/todos/:id`        | `{ title?: string, completed?: boolean }` | `{ message: string, data: Todo }` | 할 일 수정      |
| PATCH  | `/todos/:id/toggle` | -                                         | `{ message: string, data: Todo }` | 완료 상태 토글  |
| DELETE | `/todos/:id`        | -                                         | `{ message: string }`             | 할 일 삭제      |

**Todo 객체 구조:**

```typescript
type Todo = {
  id: number;
  title: string;
  completed: boolean;
  createdAt: string; // ISO 8601 형식
};
```

**에러 응답:**

```typescript
{
  message: string; // 에러 메시지
}
```

### 3. 제공되는 컴포넌트

- `TodoHeader` - 헤더 컴포넌트
- `TodoList` - 할 일 목록 래퍼
- `TodoListItem` - 개별 할 일 아이템
- `TodoListItemEmpty` - 할 일이 없을 때 표시
- `TodoEditor` - 할 일 등록 에디터

---

## 📝 미션 단계

### 미션 0: 환경 설정 및 서버 실행

**목표:** 백엔드 서버와 프론트엔드 프로젝트 실행

**요구사항:**

1. 백엔드 서버 실행

   ```bash
   cd backend
   npm install
   npm start
   # http://localhost:4000 에서 실행됨
   ```

2. 프론트엔드 실행

   ```bash
   cd frontend
   npm install
   npm run dev
   # http://localhost:3000 에서 실행됨
   ```

3. API 테스트
   - 브라우저에서 `http://localhost:4000` 접속
   - `{ ok: true, message: "TODO API running" }` 확인

**체크리스트:**

- [ ] 백엔드 서버가 4000번 포트에서 실행 중
- [ ] 프론트엔드가 3000번 포트에서 실행 중
- [ ] 기본 UI가 정상적으로 보임 (퍼블리싱만 된 상태)

---

### 미션 1: 할 일 목록 조회하기

**목표:** Server Component에서 API를 호출하여 할 일 목록 표시

**생각해볼 질문:**

1. Server Component에서 API를 어떻게 호출하는가?
2. `fetch`를 사용할 때 어떤 옵션을 설정해야 하는가?
3. 데이터가 없을 때 무엇을 보여줘야 하는가?
4. 로딩 상태는 어떻게 처리하는가?

**고민 포인트:**

```typescript
// fetch 옵션
fetch("http://localhost:4000/todos", {
  cache: "no-store", // 항상 최신 데이터?
  // cache: 'force-cache' // 캐시 사용?
  // next: { revalidate: 10 } // 10초마다 갱신?
});
// 할 일 관리 앱에 적합한 옵션은?
```

- backend/server.js에서 초기 todos 데이터(시드 데이터) 지우기

---

### 미션 2: Server Actions 이해하기

**목표:** Server Actions가 무엇인지 이해하고 기본 구조 파악

**생각해볼 질문:**

1. Server Actions는 무엇이고 왜 필요한가?
2. 'use server' 지시어는 무엇을 의미하는가?
3. Server Actions는 어디에 정의하는가?
4. Client Component에서 Server Actions를 호출할 수 있는가?

**개념 정리:**

```typescript
// Server Actions란?
// - 서버에서만 실행되는 함수
// - 데이터 변경(mutation) 작업에 사용
// - 자동으로 POST 요청으로 변환
// - Form과 통합하여 사용 가능

// 정의 방법 1: 파일 최상단에 'use server'
// actions/todoActions.ts
"use server";

export async function createTodo(title: string) {
  // 서버에서만 실행됨
}

// 정의 방법 2: 함수 내부에 'use server'
export async function deleteTodo() {
  "use server";
  // 이 함수만 서버에서 실행
}

// 사용 방법
// Client Component에서
import { createTodo } from "@/actions/todoActions";

async function handleSubmit() {
  await createTodo("새 할 일");
}
```

---

### 미션 3: 할 일 등록하기 (Server Actions)

**목표:** Server Actions를 사용하여 새로운 할 일 추가

**요구사항:**

- TodoEditor 컴포넌트에 폼 제출 기능 추가
- Server Action으로 POST API 호출
- 등록 후 목록 갱신

**생각해볼 질문:**

1. Server Actions 파일을 어디에 만들 것인가?
2. API를 호출하는 로직은 어디에 작성하는가?
3. 폼 제출 후 입력 필드를 어떻게 초기화하는가?
4. 등록 후 목록을 어떻게 갱신하는가?
5. `revalidatePath`는 무엇을 하는가?

**고민 포인트:**

1. 서버 액션은 어디에 생성을 할 것인가?
   1. src/services/actions.ts(또는 todoActions.ts)
   2. src/actions/actions.ts(또는 todoActions.ts)

---

### 미션 4: 할 일 삭제하기

**목표:** Server Action으로 할 일 삭제 기능 구현

**요구사항:**

- TodoItem에 삭제 버튼 동작 추가
- Server Action으로 DELETE API 호출
- 삭제 후 목록 갱신

**생각해볼 질문:**

1. 삭제할 todo의 id를 Server Action에 어떻게 전달하는가?
2. form 없이 Server Action을 호출할 수 있는가?
3. 삭제 확인 메시지를 보여줘야 하는가?

---

### 미션 5: 할 일 완료 토글하기

**목표:** 체크박스 클릭으로 완료 상태 변경

**요구사항:**

- 체크박스 클릭 시 완료 상태 토글
- PATCH API 호출
- UI 즉시 업데이트

**생각해볼 질문:**

1. 완료 상태를 토글하는 API 엔드포인트는?
2. 체크박스 상태를 어떻게 관리하는가?

---

### 미션 6: 할 일 수정하기

**목표:** 할 일 제목 수정 기능 구현

**요구사항:**

- 수정 버튼 클릭 시 수정 모드 진입
- TodoEditor 컴포넌트 활용
- 수정 완료 시 PUT API 호출
- 초기값과 비교하여 변경되었을 때만 API 호출

**생각해볼 질문:**

1. 수정 모드 상태를 어떻게 관리하는가?
2. 초기값을 어떻게 저장하고 비교하는가?
3. 변경사항이 없으면 API를 호출하지 않아야 하는가?

---

### 미션 7: 로딩 상태 처리하기

**목표:** Server Action 실행 중 로딩 상태 표시

**요구사항:**

- backend/server.js POST /todos API의 await 코드 주석 해제하면 등록할 때 2초 지연생김
- 할 일 등록 중 지연 상태 처리(버튼 비활성화)
- `useTransition` 또는 `useFormStatus` 활용

**생각해볼 질문:**

1. Server Action 실행 중임을 어떻게 알 수 있는가?
2. `useTransition`은 무엇이고 언제 사용하는가?
3. `useFormStatus`는 언제 사용하는가?
4. 로딩 중에는 사용자가 무엇을 할 수 없어야 하는가?

---

### 미션 8: 낙관적 업데이트 (Optimistic Updates) 구현하기

**목표:** API 응답을 기다리지 않고 UI 먼저 업데이트

**요구사항:**

- backend/server.js PATCH /todos/:id/toggle await 코드 주석 해제하면 토글할 때 2초 지연생김
- 체크박스 클릭 시 즉시 UI 업데이트
- API 실패 시 원래 상태로 복구
- `useOptimistic` Hook 활용

**생각해볼 질문:**

1. 낙관적 업데이트는 왜 필요한가?
2. API가 실패하면 어떻게 되는가?
3. `useOptimistic`은 어떻게 작동하는가?
4. 모든 작업에 낙관적 업데이트를 적용해야 하는가?

**구현 가이드(힌트):**

```typescript
// useOptimistic 사용

import { useOptimistic } from "react";

export function TodoItem({ todo }) {
  const [optimisticTodo, setOptimisticTodo] = useOptimistic(
    todo,
    (state, newCompleted: boolean) => ({
      ...state,
      completed: newCompleted,
    })
  );

  async function handleToggle() {
    // 1. UI 즉시 업데이트
    setOptimisticTodo(!optimisticTodo.completed);

    // 2. API 호출
    const result = await toggleTodo(todo.id);

    // 3. 실패 시 자동으로 원래 상태로 복구됨
    if (!result.success) {
      alert("토글 실패");
    }
  }

  return (
    <input
      type="checkbox"
      checked={optimisticTodo.completed}
      onChange={handleToggle}
    />
  );
}
```

---

## 🔍 핵심 개념 정리

### revalidatePath의 역할

```typescript
// 캐시 무효화
revalidatePath("/", "page"); // 홈 페이지 재생성
revalidatePath("/", "layout"); // layout 하위 모두

// 언제 사용?
// - 데이터 생성, 수정, 삭제 후
// - Server Action 실행 후 UI 갱신
```
