# Examen de álgebra y estadística bidimensional
### Ejercicio 1 (1 punto) - Desarrollo de logaritmos
Desarrolla el siguiente logaritmo aplicando sus propiedades y simplifica todo lo posible los términos numéricos:
$$\log \frac{1000\,\sqrt{x^5}}{y^3\,\sqrt[3]{100\,z^2}}$$
### Ejercicio 2 (1,25 puntos) - Logaritmos en distintas bases
Expresa como un único logaritmo en base $2$ la siguiente expresión:
$$2\log_2 3 + \log_4 25 - \log_8 27 + 3 - \log_{1/2} 5$$
### Ejercicio 3 (1,25 puntos) - Fracciones algebraicas
Opera y simplifica:
$$\frac{x^2 - 4}{x^2 + 3x} \cdot \frac{x^2 - 9}{x^2 - x - 2} : \frac{x^2 - 3x}{x^2 + x}$$
### Ejercicio 4 (1,5 puntos) - Método de Gauss
Resuelve el siguiente sistema por el método de Gauss:
$$\begin{cases} x + 2y - z = 9 \\ 2x - y + 3z = -7 \\ 3x + y - z = 8 \end{cases}$$
### Ejercicio 5 (1 punto) - Inecuaciones
Resuelve las siguientes inecuaciones y expresa la solución en forma de intervalo:
- **a) (0,5p)** $x^3 + 2x^2 - 5x - 6 \ge 0$
- **b) (0,5p)** $\dfrac{x - 4}{x + 2} \ge 3$
### Ejercicio 6 (1 punto) - Sistema de inecuaciones con una incógnita
Resuelve el siguiente sistema y expresa la solución en forma de intervalo:
$$\begin{cases} x^2 - x - 12 < 0 \\ \dfrac{x + 1}{2} - \dfrac{x - 3}{5} \ge 1 \end{cases}$$
### Ejercicio 7 (1,5 puntos) - Sistema de inecuaciones con dos incógnitas
Representa gráficamente la región solución del siguiente sistema y calcula sus vértices:
$$\begin{cases} 2x + y \le 8 \\ y - x \le 2 \\ y \ge 1 \end{cases}$$
### Ejercicio 8 (1,5 puntos) - Estadística bidimensional
Una profesora ha anotado las horas semanales de estudio $x$ y la nota del examen $y$ de cinco alumnos:
$$\begin{array}{c|ccccc} x & 2 & 4 & 6 & 8 & 10 \\ \hline y & 3 & 5 & 6 & 8 & 8 \end{array}$$
- **a) (0,5p)** Calcula las medias, las desviaciones típicas y la covarianza.
- **b) (0,5p)** Calcula el coeficiente de correlación e interpreta su valor.
- **c) (0,5p)** Halla la recta de regresión de $y$ sobre $x$ y estima la nota de un alumno que estudia $7$ horas semanales. ¿Es fiable la estimación?
---
## Resolución
### Solución Ejercicio 1
Aplicamos $\log \frac{M}{N} = \log M - \log N$, $\log (M \cdot N) = \log M + \log N$ y $\log M^n = n \log M$, escribiendo las raíces como potencias:
$$\log \frac{1000\,x^{5/2}}{y^3\,(100\,z^2)^{1/3}} = \log 1000 + \log x^{5/2} - \log y^3 - \frac{1}{3}\log (100\,z^2)$$
$$= 3 + \frac{5}{2}\log x - 3\log y - \frac{1}{3}\left(\log 100 + 2\log z\right)$$
$$= 3 + \frac{5}{2}\log x - 3\log y - \frac{2}{3} - \frac{2}{3}\log z$$
Agrupando los términos numéricos, $3 - \frac{2}{3} = \frac{7}{3}$:
$$\log \frac{1000\,\sqrt{x^5}}{y^3\,\sqrt[3]{100\,z^2}} = \frac{7}{3} + \frac{5}{2}\log x - 3\log y - \frac{2}{3}\log z$$
### Solución Ejercicio 2
Pasamos cada logaritmo a base $2$ con el cambio de base $\log_a M = \dfrac{\log_2 M}{\log_2 a}$:
$$\log_4 25 = \frac{\log_2 25}{\log_2 4} = \frac{\log_2 5^2}{2} = \log_2 5$$
$$\log_8 27 = \frac{\log_2 27}{\log_2 8} = \frac{\log_2 3^3}{3} = \log_2 3$$
$$\log_{1/2} 5 = \frac{\log_2 5}{\log_2 \frac{1}{2}} = \frac{\log_2 5}{-1} = -\log_2 5$$
Además, $2\log_2 3 = \log_2 9$ y $3 = \log_2 2^3 = \log_2 8$. Sustituimos:
$$\log_2 9 + \log_2 5 - \log_2 3 + \log_2 8 + \log_2 5$$
Agrupamos con las propiedades del producto y del cociente:
$$\log_2 \frac{9 \cdot 5 \cdot 8 \cdot 5}{3} = \log_2 \frac{1800}{3} = \log_2 600$$
### Solución Ejercicio 3
Dividir es multiplicar por la fracción inversa:
$$\frac{x^2 - 4}{x^2 + 3x} \cdot \frac{x^2 - 9}{x^2 - x - 2} \cdot \frac{x^2 + x}{x^2 - 3x}$$
Factorizamos cada polinomio:
1. $x^2 - 4 = (x - 2)(x + 2)$ y $x^2 - 9 = (x - 3)(x + 3)$ (diferencias de cuadrados).
2. $x^2 + 3x = x(x + 3)$, $x^2 + x = x(x + 1)$ y $x^2 - 3x = x(x - 3)$ (factor común).
3. $x^2 - x - 2 = (x + 1)(x - 2)$, porque sus raíces son $-1$ y $2$.
$$\frac{(x - 2)(x + 2) \cdot (x - 3)(x + 3) \cdot x(x + 1)}{x(x + 3) \cdot (x + 1)(x - 2) \cdot x(x - 3)}$$
Simplificamos los factores comunes $x - 2$, $x - 3$, $x + 3$, $x + 1$ y uno de los $x$:
$$\frac{x + 2}{x}$$
### Solución Ejercicio 4
Hacemos ceros debajo de la $x$ con $E_2 - 2E_1$ y $E_3 - 3E_1$:
$$\begin{cases} x + 2y - z = 9 \\ -5y + 5z = -25 \\ -5y + 2z = -19 \end{cases}$$
Dividimos la segunda ecuación entre $-5$:
$$\begin{cases} x + 2y - z = 9 \\ y - z = 5 \\ -5y + 2z = -19 \end{cases}$$
Ahora hacemos cero debajo de la $y$ con $E_3 + 5E_2$:
$$\begin{cases} x + 2y - z = 9 \\ y - z = 5 \\ -3z = 6 \end{cases}$$
El sistema es escalonado y compatible determinado. Resolvemos de abajo arriba:
1. De la tercera ecuación, $z = -2$.
2. De la segunda, $y + 2 = 5 \Rightarrow y = 3$.
3. De la primera, $x + 6 + 2 = 9 \Rightarrow x = 1$.
La solución es $x = 1$, $y = 3$, $z = -2$.
Comprobación en la segunda y la tercera ecuación: $2 - 3 - 6 = -7$ y $3 + 3 + 2 = 8$.
### Solución Ejercicio 5
**a)** Buscamos raíces enteras entre los divisores de $6$ y aplicamos Ruffini con $x = 2$:
$$\begin{array}{r|rrrr} & 1 & 2 & -5 & -6 \\ 2 & & 2 & 8 & 6 \\ \hline & 1 & 4 & 3 & 0 \end{array}$$
Queda $x^2 + 4x + 3 = (x + 1)(x + 3)$, así que $x^3 + 2x^2 - 5x - 6 = (x - 2)(x + 1)(x + 3)$. Las raíces son $-3$, $-1$ y $2$. Estudiamos el signo en cada intervalo:
1. En $(-\infty, -3)$, por ejemplo $x = -4$: $(-6)(-3)(-1) = -18 < 0$.
2. En $(-3, -1)$, por ejemplo $x = -2$: $(-4)(-1)(1) = 4 > 0$.
3. En $(-1, 2)$, por ejemplo $x = 0$: $(-2)(1)(3) = -6 < 0$.
4. En $(2, +\infty)$, por ejemplo $x = 3$: $(1)(4)(6) = 24 > 0$.
La desigualdad no es estricta, así que las raíces entran. Solución: $[-3, -1] \cup [2, +\infty)$.
**b)** Pasamos todo a un miembro y operamos:
$$\frac{x - 4}{x + 2} - 3 \ge 0 \Rightarrow \frac{x - 4 - 3(x + 2)}{x + 2} \ge 0 \Rightarrow \frac{-2x - 10}{x + 2} \ge 0$$
El numerador se anula en $x = -5$ y el denominador en $x = -2$. Estudiamos el signo:
1. En $(-\infty, -5)$, por ejemplo $x = -6$: $\frac{2}{-4} < 0$, no cumple.
2. En $(-5, -2)$, por ejemplo $x = -3$: $\frac{-4}{-1} > 0$, cumple.
3. En $(-2, +\infty)$, por ejemplo $x = 0$: $\frac{-10}{2} < 0$, no cumple.
$x = -5$ anula la fracción y entra; $x = -2$ anula el denominador y no entra. Solución: $[-5, -2)$.
### Solución Ejercicio 6
Resolvemos cada inecuación por separado.
Primera: $x^2 - x - 12 = 0$ tiene raíces $x = \frac{1 \pm \sqrt{1 + 48}}{2} = \frac{1 \pm 7}{2}$, es decir, $x = -3$ y $x = 4$. La parábola se abre hacia arriba, así que es negativa entre las raíces. Como la desigualdad es estricta, la solución es $(-3, 4)$.
Segunda: multiplicamos por $10$, el mínimo común múltiplo de los denominadores:
$$5(x + 1) - 2(x - 3) \ge 10 \Rightarrow 5x + 5 - 2x + 6 \ge 10 \Rightarrow 3x \ge -1 \Rightarrow x \ge -\frac{1}{3}$$
Su solución es $\left[-\frac{1}{3}, +\infty\right)$.
La solución del sistema es la intersección de ambas: $(-3, 4) \cap \left[-\frac{1}{3}, +\infty\right) = \left[-\frac{1}{3}, 4\right)$.
### Solución Ejercicio 7
Representamos cada recta frontera y elegimos el semiplano con un punto de prueba:
1. $2x + y = 8$ pasa por $(0, 8)$ y $(4, 0)$. El punto $(0, 0)$ cumple $0 \le 8$: el semiplano es el que contiene al origen (por debajo de la recta).
2. $y - x = 2$, es decir, $y = x + 2$, pasa por $(0, 2)$ y $(-2, 0)$. El punto $(0, 0)$ cumple $0 \le 2$: el semiplano es el que contiene al origen (por debajo de la recta).
3. $y = 1$ es una recta horizontal y el semiplano es el que queda por encima.
Las rectas son frontera de la región porque las desigualdades no son estrictas.
![Región solución del sistema de inecuaciones](algebra-estadistica-4-region.png)
La región solución es el triángulo cuyos vértices son las intersecciones de las rectas dos a dos:
$$\begin{cases} 2x + y = 8 \\ y - x = 2 \end{cases} \Rightarrow 3x = 6 \Rightarrow x = 2 \Rightarrow (2, 4)$$
$$\begin{cases} 2x + y = 8 \\ y = 1 \end{cases} \Rightarrow 2x = 7 \Rightarrow \left(\frac{7}{2}, 1\right)$$
$$\begin{cases} y - x = 2 \\ y = 1 \end{cases} \Rightarrow x = -1 \Rightarrow (-1, 1)$$
Por ejemplo, el punto $(1, 2)$ está dentro: $4 \le 8$, $1 \le 2$ y $2 \ge 1$.
### Solución Ejercicio 8
**a)** Calculamos las sumas necesarias con $n = 5$: $\sum x_i = 30$, $\sum y_i = 30$, $\sum x_i^2 = 220$, $\sum y_i^2 = 198$ y $\sum x_i y_i = 206$.
$$\bar{x} = \frac{30}{5} = 6, \qquad \bar{y} = \frac{30}{5} = 6$$
$$\sigma_x^2 = \frac{220}{5} - 6^2 = 8 \Rightarrow \sigma_x = \sqrt{8} \approx 2{,}83$$
$$\sigma_y^2 = \frac{198}{5} - 6^2 = 39{,}6 - 36 = 3{,}6 \Rightarrow \sigma_y = \sqrt{3{,}6} \approx 1{,}90$$
$$\sigma_{xy} = \frac{206}{5} - 6 \cdot 6 = 41{,}2 - 36 = 5{,}2$$
**b)** El coeficiente de correlación es:
$$r = \frac{\sigma_{xy}}{\sigma_x \sigma_y} = \frac{5{,}2}{\sqrt{8} \cdot \sqrt{3{,}6}} = \frac{5{,}2}{\sqrt{28{,}8}} \approx 0{,}97$$
Es positivo y muy próximo a $1$: la correlación es lineal, directa y muy fuerte. Cuantas más horas estudia un alumno, mayor es su nota.
**c)** La pendiente de la recta de regresión de $y$ sobre $x$ es $\frac{\sigma_{xy}}{\sigma_x^2} = \frac{5{,}2}{8} = 0{,}65$:
$$y - \bar{y} = \frac{\sigma_{xy}}{\sigma_x^2}(x - \bar{x}) \Rightarrow y - 6 = 0{,}65(x - 6) \Rightarrow y = 0{,}65x + 2{,}1$$
Para $x = 7$: $y = 0{,}65 \cdot 7 + 2{,}1 = 6{,}65$, es decir, una nota de unos $6{,}65$ puntos.
La estimación es fiable porque $r \approx 0{,}97$ está muy cerca de $1$ y $x = 7$ está dentro del rango de los datos observados (de $2$ a $10$).
