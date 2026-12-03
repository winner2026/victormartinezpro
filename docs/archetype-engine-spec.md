# Especificación Técnica: Motor de Clasificación `ArchetypeEngine` v2.0 (Corregida)

## 1. Objetivo de la Arquitectura
Corregir `calculateVoiceArchetype` y su integración en [src/domain/archetype/ArchetypeEngine.ts](file:///C:/Proyectos/oratoria-efectiva/src/domain/archetype/ArchetypeEngine.ts) para:
1. Incorporar las **12 preguntas** de [app/onboarding/page.tsx](file:///C:/Proyectos/oratoria-efectiva/app/onboarding/page.tsx) separando estrictamente la capa vocal de la capa comercial.
2. Normalizar todas las dimensiones a escala `0–100` antes de calcular los 8 arquetipos.
3. Garantizar que los **8 arquetipos** (`ARC-01-LM` a `ARC-08-RCE`) sean alcanzables sin vetos absolutos ni sesgos de desempate.
4. Mantener **independencia total** entre el Diagnóstico 1 (`declaredProfile`) y el Diagnóstico 2 (`observedVoiceProfile`).

---

## 2. Separación de Capas y Modelo de Salida

Las puntuaciones dimensionales representan **afinidad diagnóstica** (no nivel de competencia ni dominio). El diagnóstico integrado mantiene diferenciados 5 objetos:

1. **`declaredProfile`**: Arquetipo declarado (`archetype`), top 2 dimensiones de afinidad y puntajes normalizados de los 8 arquetipos (`0–100`). Calculado **únicamente** con las 10 preguntas estructurales, sin depender de métricas de audio.
2. **`primaryObstacle`**: Obstáculo principal detectado en `fearSymptom`, `speakingPace`, `fillerWords`, `impromptuAbility` y `vocalTone` (`RITMO_ACELERADO`, `BLOQUEO_MENTAL`, `TENSION_FISIOLOGICA`, `MULETILLAS_Y_RODEOS`, `MONOTONIA_O_BAJO_PESO`, o `NINGUNO_CRITICO` si faltan datos).
3. **`developmentNeeds`**: Lista de necesidades de desarrollo derivadas del obstáculo y las dimensiones de regulación/claridad/modulación (sin confundirse con competencia).
4. **`observedVoiceProfile`**: Resultado de `determineArchetypeFromVoice(measuredMetrics)` evaluando los 8 arquetipos **sin recibir bonificaciones** por el perfil declarado.
5. **`commercialPriority`**: Calculado exclusivamente a partir de `cost` (`primaryPainContext`) y `urgency` (`CRITICA | ALTA | ESTRATEGICA | EXPLORATORIA`). Cambiar `cost` o `urgency` **nunca** altera `declaredProfile`.

---

## 3. Matriz Dimensional Corregida (10 Preguntas Estructurales → 7 Dimensiones)

> `P3 (cost)` y `P11 (urgency)` se excluyen completamente de la matriz dimensional.

### P1. `objective`
| `optionId` | `leadership` | `strategy` | `sales` | `oratory` | `clarity` | `regulation` | `empathy` |
|---|---:|---:|---:|---:|---:|---:|---:|
| `liderazgo` | +30 | +10 | 0 | 0 | 0 | 0 | +10 |
| `ventas` | 0 | +10 | +35 | 0 | 0 | 0 | +10 |
| `confianza` | +10 | 0 | 0 | +25 | 0 | +10 | +15 |
| `claridad` | 0 | +10 | 0 | 0 | +35 | +5 | 0 |

### P2. `profession`
| `optionId` | `leadership` | `strategy` | `sales` | `oratory` | `clarity` | `regulation` | `empathy` |
|---|---:|---:|---:|---:|---:|---:|---:|
| `direccion` | +25 | +20 | 0 | 0 | 0 | 0 | +10 |
| `comercial` | 0 | +5 | +30 | 0 | 0 | 0 | +15 |
| `consultoria` | 0 | +15 | 0 | 0 | +25 | 0 | +5 |
| `creador` | 0 | 0 | 0 | +30 | +10 | 0 | +15 |

### P4. `fearSymptom`
| `optionId` | `leadership` | `strategy` | `sales` | `oratory` | `clarity` | `regulation` | `empathy` |
|---|---:|---:|---:|---:|---:|---:|---:|
| `temblor` | 0 | 0 | 0 | 0 | 0 | +25 | +5 |
| `mente_blanco` | 0 | +5 | 0 | 0 | +20 | +10 | 0 |
| `nudo_garganta` | 0 | 0 | 0 | 0 | 0 | +25 | 0 |
| `aceleracion` | 0 | +15 | +5 | 0 | +5 | +15 | 0 |

### P5. `speakingPace`
| `optionId` | `leadership` | `strategy` | `sales` | `oratory` | `clarity` | `regulation` | `empathy` |
|---|---:|---:|---:|---:|---:|---:|---:|
| `demasiado_rapido` | 0 | +10 | +5 | 0 | +10 | +15 | 0 |
| `monotono_plano` | 0 | +5 | 0 | +20 | +10 | 0 | +15 |
| `pausas_incomodas` | +10 | +10 | 0 | 0 | +15 | +5 | 0 |
| `variable_ansioso` | +5 | +10 | +5 | 0 | 0 | +15 | 0 |

### P6. `fillerWords`
| `optionId` | `leadership` | `strategy` | `sales` | `oratory` | `clarity` | `regulation` | `empathy` |
|---|---:|---:|---:|---:|---:|---:|---:|
| `muy_frecuente` | 0 | 0 | 0 | 0 | +20 | +10 | 0 |
| `ante_preguntas` | +5 | +20 | +5 | 0 | +10 | 0 | 0 |
| `ocasional_rigido` | 0 | 0 | 0 | +10 | +5 | +10 | +15 |
| `quiero_pulir` | +10 | +10 | +5 | +5 | +15 | 0 | 0 |

### P7. `highStakesScenario`
| `optionId` | `leadership` | `strategy` | `sales` | `oratory` | `clarity` | `regulation` | `empathy` |
|---|---:|---:|---:|---:|---:|---:|---:|
| `juntas_directivas` | +20 | +25 | 0 | 0 | +5 | 0 | 0 |
| `negociacion_1a1` | 0 | +10 | +25 | 0 | 0 | 0 | +15 |
| `auditorios_eventos` | +5 | 0 | 0 | +30 | 0 | 0 | +10 |
| `videos_camaras` | 0 | 0 | +5 | +15 | +15 | 0 | +15 |

### P8. `impromptuAbility`
| `optionId` | `leadership` | `strategy` | `sales` | `oratory` | `clarity` | `regulation` | `empathy` |
|---|---:|---:|---:|---:|---:|---:|---:|
| `bloqueo_total` | 0 | +10 | 0 | 0 | +10 | +20 | 0 |
| `rodeos_largos` | 0 | +15 | 0 | 0 | +20 | 0 | 0 |
| `correcto_sin_brillo` | +15 | 0 | +5 | +15 | 0 | 0 | +10 |
| `falta_precision` | 0 | +15 | +5 | 0 | +20 | 0 | 0 |

### P9. `vocalTone`
| `optionId` | `leadership` | `strategy` | `sales` | `oratory` | `clarity` | `regulation` | `empathy` |
|---|---:|---:|---:|---:|---:|---:|---:|
| `debil_apagada` | +5 | 0 | 0 | +10 | 0 | +15 | +10 |
| `aguda_tensa` | 0 | 0 | 0 | 0 | 0 | +20 | +10 |
| `aceptable_sin_peso` | +20 | +10 | +5 | 0 | 0 | 0 | +5 |
| `aspiracion_grave` | +25 | +10 | +5 | +5 | 0 | 0 | 0 |

### P10. `audienceSize`
| `optionId` | `leadership` | `strategy` | `sales` | `oratory` | `clarity` | `regulation` | `empathy` |
|---|---:|---:|---:|---:|---:|---:|---:|
| `pequeno_1_5` | +10 | +10 | +10 | 0 | 0 | 0 | +20 |
| `mediano_10_50` | +15 | +10 | +5 | +10 | +10 | 0 | +5 |
| `masivo_50_mas` | +5 | 0 | 0 | +25 | 0 | +5 | 0 |
| `audiencias_digitales` | 0 | 0 | +5 | +15 | +15 | 0 | +15 |

### P12. `archetypeVector`
| `optionId` | `leadership` | `strategy` | `sales` | `oratory` | `clarity` | `regulation` | `empathy` |
|---|---:|---:|---:|---:|---:|---:|---:|
| `lider_magnetico` | +25 | +5 | 0 | 0 | 0 | 0 | +10 |
| `persuasor_estrategico` | 0 | +10 | +25 | 0 | 0 | 0 | +5 |
| `comunicador_cristalino` | 0 | +10 | 0 | 0 | +25 | 0 | 0 |
| `orador_apasionado` | 0 | 0 | 0 | +25 | 0 | 0 | +10 |

---

## 4. Máximos Teóricos y Fórmulas Definitivas

### 4.1 Máximos teóricos por dimensión (suma del mayor peso por cada una de las 10 preguntas estructurales)
- `max(leadership) = 30 + 25 + 0 + 10 + 10 + 20 + 15 + 25 + 15 + 25 = 175`
- `max(strategy) = 10 + 20 + 15 + 10 + 20 + 25 + 15 + 10 + 10 + 10 = 145`
- `max(sales) = 35 + 30 + 5 + 5 + 5 + 25 + 5 + 5 + 10 + 25 = 150`
- `max(oratory) = 25 + 30 + 0 + 20 + 10 + 30 + 15 + 10 + 25 + 25 = 190`
- `max(clarity) = 35 + 25 + 20 + 15 + 20 + 15 + 20 + 0 + 15 + 25 = 190`
- `max(regulation) = 10 + 0 + 25 + 15 + 10 + 0 + 20 + 20 + 5 + 0 = 105`
- `max(empathy) = 15 + 15 + 5 + 15 + 15 + 15 + 10 + 10 + 20 + 10 = 130`

### 4.2 Normalización a escala `0–100`
Para cada dimensión `d`:
`norm(d) = clamp(0, 100, (raw(d) / max(d)) * 100)`

*(Si `answers` está vacío o todas las opciones son inválidas, `norm(d) = 0` para todas las dimensiones y se asigna el perfil base determinista `LIDER_MAGNETICO` sin lanzar excepciones).*

### 4.3 Puntuación de los 8 arquetipos (sobre dimensiones normalizadas)
- `LIDER_MAGNETICO` (`ARC-01-LM`): `0.70 * norm(leadership) + 0.20 * norm(regulation) + 0.10 * norm(oratory)`
- `COMANDANTE_ESTRATEGICO` (`ARC-02-CE`): `0.60 * norm(strategy) + 0.30 * norm(leadership) + 0.10 * norm(clarity)`
- `PERSUASOR_ALTO_CIERRE` (`ARC-03-PAC`): `0.70 * norm(sales) + 0.20 * norm(strategy) + 0.10 * norm(empathy)`
- `ORADOR_VISIONARIO` (`ARC-04-OV`): `0.70 * norm(oratory) + 0.20 * norm(leadership) + 0.10 * norm(empathy)`
- `COMUNICADOR_CRISTALINO` (`ARC-05-CC`): `0.75 * norm(clarity) + 0.15 * norm(regulation) + 0.10 * norm(strategy)`
- `ANCLA_NEUROVOCAL` (`ARC-06-ANV`): `0.75 * norm(regulation) + 0.15 * norm(clarity) + 0.10 * norm(empathy)`
- `AUTORIDAD_ANALITICA` (`ARC-07-AA`): `0.50 * norm(clarity) + 0.40 * norm(strategy) + 0.10 * norm(leadership)`
- `RESONADOR_EMPATICO` (`ARC-08-RCE`): `0.60 * norm(empathy) + 0.25 * norm(leadership) + 0.15 * norm(oratory)`

### 4.4 Capa Comercial (`cost` y `urgency`)
- `primaryPainContext`: `ventas_perdidas` → `"COMERCIAL"`, `freno_laboral` → `"CRECIMIENTO"`, `baja_presencia` → `"VISIBILIDAD"`, `ansiedad_previa` → `"REGULACION"`, otro → `"GENERAL"`.
- `commercialPriority`: `critica_inmediata` → `"CRITICA"`, `alta_trimestre` → `"ALTA"`, `habilidad_vida` → `"ESTRATEGICA"`, `diagnostico_inicial` → `"EXPLORATORIA"`, otro → `"EXPLORATORIA"`.

---

## 5. Reglas de Desempate Deterministas (Neutrales para los 8 Arquetipos)

1. **Diferencia mínima significativa (`0.5` pts):** Al ordenar candidatos `A` y `B`, si `|score(A) - score(B)| >= 0.5`, gana el de mayor `score`.
2. **Desempate por dimensión dominante primaria:** Si `|score(A) - score(B)| < 0.5`, gana el arquetipo cuya **dimensión primaria normalizada** (`leadership` para `LIDER_MAGNETICO`, `strategy` para `COMANDANTE_ESTRATEGICO`, `sales` para `PERSUASOR_ALTO_CIERRE`, `oratory` para `ORADOR_VISIONARIO`, `clarity` para `COMUNICADOR_CRISTALINO`, `regulation` para `ANCLA_NEUROVOCAL`, `clarity` para `AUTORIDAD_ANALITICA`, `empathy` para `RESONADOR_EMPATICO`) sea mayor.
3. **Desempate por dimensión secundaria:** Si persiste empate (`< 0.5`), gana el de mayor **dimensión secundaria normalizada** (segundo término de su fórmula).
4. **Desempate final por código:** Si aún persiste empate exacto, orden alfabético ascendente por `code` (`ARC-01-LM` < … < `ARC-08-RCE`).

---

## 6. Independencia de Diagnósticos (`calculateVoiceArchetype` vs `determineArchetypeFromVoice`)

- `calculateVoiceArchetype(answers)` **solo** recibe `answers` (no recibe métricas de audio) y devuelve `declaredProfile` (más helper completo `evaluateDeclaredDiagnostic(answers)` con `declaredProfile`, `primaryObstacle`, `developmentNeeds` y `commercialPriority`).
- `determineArchetypeFromVoice(measuredMetrics)` **solo** recibe las métricas acústicas reales del audio de 15s (se elimina el parámetro `preferredArchetypeId` y la bonificación `+4`).
- El diagnóstico integrado en `/api/analysis` compara `declaredProfile` vs `observedVoiceProfile` (indicando si coinciden o hay brecha) **sin sobrescribir ninguno de los dos**.

---

## 7. Suite de Casos de Prueba (14 Casos)

1. **Alcanzabilidad 1/8 — `LIDER_MAGNETICO`**
2. **Alcanzabilidad 2/8 — `COMANDANTE_ESTRATEGICO`**
3. **Alcanzabilidad 3/8 — `PERSUASOR_ALTO_CIERRE`**
4. **Alcanzabilidad 4/8 — `ORADOR_VISIONARIO`**
5. **Alcanzabilidad 5/8 — `COMUNICADOR_CRISTALINO`**
6. **Alcanzabilidad 6/8 — `ANCLA_NEUROVOCAL`** (por puntaje ponderado, sin veto)
7. **Alcanzabilidad 7/8 — `AUTORIDAD_ANALITICA`**
8. **Alcanzabilidad 8/8 — `RESONADOR_EMPATICO`**
9. **Anti-Veto:** Director comercial con objetivo liderazgo + temblor + voz monótona NO cae automáticamente en `ANCLA_NEUROVOCAL`; reporta obstáculo `TENSION_FISIOLOGICA`.
10. **Independencia comercial:** Cambiar `cost` y `urgency` entre todas sus opciones modifica `commercialPriority` y `primaryPainContext`, pero mantiene **idéntico** el arquetipo declarado y los puntajes dimensionales.
11. **Normalización 0–100:** Todas las dimensiones normalizadas permanecen en `[0, 100]` y el puntaje máximo de cada dimensión equivale exactamente a `100` al elegir todas sus opciones máximas.
12. **Desempate determinista (`< 0.5` pts):** Dos arquetipos dentro de `0.5` puntos desempatan por dimensión primaria, luego secundaria, y finalmente por código, sin sesgo hacia `archetypeVector`.
13. **Robustez ante entradas incompletas o inválidas:** `{}` (vacío), respuestas parciales (3 de 12) y valores desconocidos (`{ objective: "invalido" }`) nunca devuelven `NaN`, `undefined` ni lanzan excepciones.
14. **Separación Declarado vs. Observado:** `determineArchetypeFromVoice(metrics)` devuelve exactamente el mismo `observedVoiceProfile` sin importar qué `declaredProfile` tenga el usuario.

---

## 8. Archivos a Modificar cuando se Apruebe la Implementación
1. [src/domain/archetype/ArchetypeEngine.ts](file:///C:/Proyectos/oratoria-efectiva/src/domain/archetype/ArchetypeEngine.ts) — Matriz corregida, normalización 0–100, desempates neutrales, separación de `evaluateDeclaredDiagnostic` y `determineArchetypeFromVoice` sin bonificación.
2. [app/api/onboarding/route.ts](file:///C:/Proyectos/oratoria-efectiva/app/api/onboarding/route.ts) — Guardar y devolver `declaredProfile`, `primaryObstacle` y `commercialPriority`.
3. [app/api/analysis/route.ts](file:///C:/Proyectos/oratoria-efectiva/app/api/analysis/route.ts) — Llamar `determineArchetypeFromVoice(result.metrics)` sin bono y devolver Diagnóstico Integrado (`declaredProfile` + `observedVoiceProfile` sin sobrescribirse).
4. [app/voz_efectiva/page.tsx](file:///C:/Proyectos/oratoria-efectiva/app/voz_efectiva/page.tsx) — Mostrar claramente Perfil Declarado vs. Perfil Vocal Observado, Obstáculo Principal y Entrenamiento Recomendado.
5. `tests/archetypeEngine.test.ts` (nuevo) — Suite automatizada con los 14 casos de prueba.
