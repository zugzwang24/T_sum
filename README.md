# 황금을 찾아라 (T-SUM)

서울시 공공데이터를 바탕으로 업종·운영 시간대·타깃 연령에 맞는 행정동을 추천합니다. 커피·음료에서 시작해 한식, 치킨, 편의점 등 10개 업종을 지원합니다. 백엔드가 추천 점수를 계산하고, AI 설명은 결과를 해석하는 데 사용합니다.

상세 기획과 설계는 [프로젝트 개발 요약](./PROJECT_DEVELOPMENT_SUMMARY.md)을 참고하세요.

## 로컬 실행

Docker Desktop과 Node.js가 필요합니다. 로컬에 설치된 PostgreSQL과의 충돌을 피하기 위해 개발용 DB는 `localhost:5433`을 사용합니다.

```powershell
docker compose up -d

if (-not (Test-Path backend/.env)) {
    Copy-Item backend/.env.example backend/.env
}

Set-Location backend
npm ci
npm run prisma:generate
npm run prisma:migrate:deploy
npm run db:seed
npm start
```

저장소 루트에서 새 터미널을 열어 프론트엔드를 실행합니다.

```powershell
Set-Location frontend
npm ci
npm run dev
```

- 프론트엔드: <http://localhost:5173>
- 백엔드 API: <http://localhost:4000/api>
- 상태 확인: <http://localhost:4000/api/health>

DB가 잠시 내려가면 추천, 메타, 상세, 상권 비교 조회는 CSV 데이터로 자동 전환됩니다. 이때 health 응답은 `status: "degraded"`와 `database.connected: false`를 표시합니다. 회원가입, 로그인, 저장, 비교함처럼 DB가 필요한 요청은 HTTP 503을 반환합니다.

`backend/.env`에 이미 다른 `DATABASE_URL`이 있다면 아래 로컬 주소로 바꿔야 합니다.

```dotenv
DATABASE_URL=postgresql://t_sum_user:t_sum_password@localhost:5433/t_sum?schema=public
```

## DB 초기화 및 확인

마이그레이션과 CSV 시드 import는 최초 실행 시 반드시 한 번 수행합니다.

```powershell
Set-Location backend
npm run prisma:migrate:deploy
npm run db:seed
npx prisma migrate status
```

DB 컨테이너 상태와 로그는 다음 명령으로 확인할 수 있습니다.

```powershell
docker compose ps
docker compose logs postgres
```

## 아키텍처와 코드 위치

```text
서울시 원천 CSV → Python 전처리 → 상권 feature CSV
                                    ↓ Prisma seed
                                 PostgreSQL
                                    ↕ Prisma
Vite·React 프론트엔드 ↔ Express API
```

| 위치 | 역할 |
| --- | --- |
| `data_analysis/data/raw/` | 서울시 유동인구·추정매출 원천 CSV |
| `data_analysis/data/processed/` | Python(pandas, numpy) 전처리 및 업종별 산출물 |
| `backend/prisma/` | PostgreSQL 스키마, 마이그레이션, 상권 데이터 적재 |
| `backend/src/` | Node.js·Express API, Prisma 조회, JWT 인증, 추천 점수와 AI 설명 |
| `frontend/src/` | Vite·React·TypeScript·Tailwind 기반 화면과 API 호출 |
| `analysis/validate_recommendation.js` | 운영 시간대·타깃 연령에 따른 추천 순위 비교 |

## 데이터 전처리와 추천

| 스크립트 | 산출물 | 처리 |
| --- | --- | --- |
| `pop.py` | `pop_features.csv` | 2025년 유동인구를 행정동별로 집계하고 연령대·시간대 비중 계산 |
| `sales.py` | `sales_features.csv` | 10개 업종의 매출을 행정동·분기별로 집계 |
| `process.py` | `area_features.csv` | 행정동 기준으로 두 데이터를 결합하고 월 유동인구 추정·업종 전환효율 계산 |

저장소에 포함된 `area_features.csv`는 3,720행입니다. `process.py`를 실행하면 산출물을 다시 만들 수 있으며, 커피·음료 호환 파일인 `cafe_area_features.csv`도 생성합니다.

추천 점수는 업종전환효율(30%), 타깃 매출비율(25%), 타깃 유동인구(20%), 선택 시간대 매출비중(15%), 객단가(10%)를 합산하고 데이터 신뢰도를 반영합니다. `useAdjustedScore=true`는 지표 정규화에 1·99 백분위수를 사용하며, `stableOnly=true`는 `minQualityScore` 기준 미달 후보를 제외합니다.

Prisma 시드는 `District`, `BusinessCategory`, `Dataset`, `AreaFeature`를 추가하거나 갱신합니다. 회원, 추천 이력, 저장 상권, 비교함은 별도 테이블에 저장합니다.

## 환경변수

백엔드 예시값은 `backend/.env.example`에 있습니다.

| 변수 | 용도 |
| --- | --- |
| `PORT` | 백엔드 포트. 기본 `4000` |
| `DATABASE_URL` | Prisma PostgreSQL 연결 주소. Compose 로컬 포트는 `5433` |
| `DATA_PATH` | 시드와 조회용 CSV. 기본 `../data_analysis/data/processed/area_features.csv` |
| `JWT_SECRET`, `JWT_EXPIRES_IN` | 로그인 토큰 서명 키와 만료 기간. 기본 만료 `7d` |
| `EXPLANATION_PROVIDER` | AI 설명 제공자. `openai`, `ollama` 또는 `rule` |
| `OPENAI_API_KEY`, `OPENAI_MODEL` | OpenAI 설명용 키와 모델. 키가 없거나 호출이 실패하면 규칙 기반 해설 사용 |
| `VITE_API_BASE_URL` | 프론트엔드 빌드에서 사용할 백엔드 API 주소 |

## 주요 API

| 경로 | 용도 |
| --- | --- |
| `GET /api/health`, `GET /api/meta` | DB 연결 상태와 지원 업종·시간대 조회 |
| `GET /api/recommendations` | 업종·시간대·연령대별 상권 추천 |
| `GET /api/areas`, `GET /api/areas/:areaCode` | 행정동 검색과 상세 분석 |
| `GET /api/compare` | 두 행정동의 지표 비교 |
| `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` | 회원가입·로그인·내 정보 |
| `/api/saved-areas`, `/api/comparisons` | 저장 상권과 비교함 관리. JWT 인증 필요 |
| `POST /api/ai/area-report`, `POST /api/ai/compare-summary`, `POST /api/ai/reliability-explanation` | AI 설명 생성 |

## 배포 환경

Render 백엔드는 CSV가 있는 `data_analysis/`에도 접근해야 하므로 서비스의 Root Directory는 저장소 루트로 두고 명령에서 `backend`로 이동합니다. Render의 Environment에서 운영 `DATABASE_URL`과 `JWT_SECRET`을 설정하세요.

- 빌드 명령 `cd backend && npm ci --include=dev && npm run prisma:generate`
- 시작 명령 `cd backend && npm start`

운영 DB에는 배포 전 `npm run prisma:migrate:deploy`로 변경된 스키마를 적용합니다. 빈 DB를 처음 설정할 때 `npm run db:seed`로 상권 데이터를 적재합니다. 두 명령 모두 `backend/`에서 운영 DB 연결을 설정한 상태로 실행합니다.

Vercel 프론트엔드의 `VITE_API_BASE_URL`에는 실제 백엔드의 `/api` 주소를 설정합니다. 비밀키와 운영 DB 접속 정보는 배포 서비스의 환경변수에 보관합니다.
