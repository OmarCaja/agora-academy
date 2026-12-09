# Examen de álgebra y estadística bidimensional
### Ejercicio 1 (1 punto) - Desarrollo de logaritmos
Desarrolla el siguiente logaritmo aplicando sus propiedades y simplifica todo lo posible los términos numéricos:
$$\log \frac{1000\,x^2\,\sqrt[3]{y}}{\sqrt{10\,z^5}}$$
### Ejercicio 2 (1,25 puntos) - Logaritmos en distintas bases
Expresa como un único logaritmo en base $2$ la siguiente expresión:
$$2\log_2 3 + \log_4 25 - \log_8 27 + 3 - \log_{1/2} 7$$
### Ejercicio 3 (1,25 puntos) - Fracciones algebraicas
Opera y simplifica:
$$\frac{x^2 - 4}{x^2 + 3x} \cdot \frac{x^2 - 9}{x^2 - x - 2} : \frac{x^2 - 5x + 6}{x^2 + x}$$
### Ejercicio 4 (1,5 puntos) - Método de Gauss
Resuelve el siguiente sistema por el método de Gauss:
$$\begin{cases} x + 2y - z = 3 \\ 2x - y + 3z = 6 \\ 3x + y + z = 7 \end{cases}$$
### Ejercicio 5 (1 punto) - Inecuaciones
Resuelve las siguientes inecuaciones y expresa la solución en forma de intervalo:
- **a) (0,5p)** $x^3 - 4x^2 + x + 6 \ge 0$
- **b) (0,5p)** $\dfrac{2x - 1}{x + 3} \ge 1$
### Ejercicio 6 (1 punto) - Sistema de inecuaciones con una incógnita
Resuelve el siguiente sistema y expresa la solución en forma de intervalo:
$$\begin{cases} x^2 - x - 6 < 0 \\ \dfrac{x + 3}{2} - \dfrac{x - 1}{3} \ge 2 \end{cases}$$
### Ejercicio 7 (1,5 puntos) - Sistema de inecuaciones con dos incógnitas
Representa gráficamente la región solución del siguiente sistema y calcula sus vértices:
$$\begin{cases} x + 2y \le 8 \\ x - y \ge -1 \\ y \ge 1 \end{cases}$$
### Ejercicio 8 (1,5 puntos) - Estadística bidimensional
Un profesor ha anotado las horas de estudio semanales $x$ de cinco alumnos y la nota $y$ que sacaron en el último examen:
$$\begin{array}{c|ccccc} x & 1 & 2 & 3 & 4 & 5 \\ \hline y & 3 & 5 & 5 & 7 & 10 \end{array}$$
- **a) (0,5p)** Calcula las medias, las desviaciones típicas y la covarianza.
- **b) (0,5p)** Calcula el coeficiente de correlación e interpreta su valor.
- **c) (0,5p)** Halla la recta de regresión de $y$ sobre $x$ y estima la nota de un alumno que estudia $4{,}5$ horas semanales. ¿Es fiable la estimación?
---
## Resolución
### Solución Ejercicio 1
Aplicamos $\log \frac{M}{N} = \log M - \log N$, $\log (M \cdot N) = \log M + \log N$ y $\log M^n = n \log M$, escribiendo las raíces como potencias:
$$\log \frac{1000\,x^2\,y^{1/3}}{(10\,z^5)^{1/2}} = \log 1000 + \log x^2 + \log y^{1/3} - \frac{1}{2}\log (10\,z^5)$$
$$= 3 + 2\log x + \frac{1}{3}\log y - \frac{1}{2}\left(\log 10 + 5\log z\right)$$
$$= 3 + 2\log x + \frac{1}{3}\log y - \frac{1}{2} - \frac{5}{2}\log z$$
Agrupando los términos numéricos, $3 - \frac{1}{2} = \frac{5}{2}$:
$$\log \frac{1000\,x^2\,\sqrt[3]{y}}{\sqrt{10\,z^5}} = \frac{5}{2} + 2\log x + \frac{1}{3}\log y - \frac{5}{2}\log z$$
### Solución Ejercicio 2
Pasamos cada logaritmo a base $2$ con el cambio de base $\log_a M = \dfrac{\log_2 M}{\log_2 a}$:
$$\log_4 25 = \frac{\log_2 25}{\log_2 4} = \frac{\log_2 5^2}{2} = \log_2 5$$
$$\log_8 27 = \frac{\log_2 27}{\log_2 8} = \frac{\log_2 3^3}{3} = \log_2 3$$
$$\log_{1/2} 7 = \frac{\log_2 7}{\log_2 \frac{1}{2}} = \frac{\log_2 7}{-1} = -\log_2 7$$
Además, $2\log_2 3 = \log_2 9$ y $3 = \log_2 2^3 = \log_2 8$. Sustituimos:
$$\log_2 9 + \log_2 5 - \log_2 3 + \log_2 8 + \log_2 7$$
Agrupamos con las propiedades del producto y del cociente:
$$\log_2 \frac{9 \cdot 5 \cdot 8 \cdot 7}{3} = \log_2 \frac{2520}{3} = \log_2 840$$
### Solución Ejercicio 3
Dividir es multiplicar por la fracción inversa:
$$\frac{x^2 - 4}{x^2 + 3x} \cdot \frac{x^2 - 9}{x^2 - x - 2} \cdot \frac{x^2 + x}{x^2 - 5x + 6}$$
Factorizamos cada polinomio:
1. $x^2 - 4 = (x - 2)(x + 2)$ y $x^2 - 9 = (x - 3)(x + 3)$ (diferencias de cuadrados).
2. $x^2 + 3x = x(x + 3)$ y $x^2 + x = x(x + 1)$ (factor común).
3. $x^2 - x - 2 = (x - 2)(x + 1)$, porque sus raíces son $2$ y $-1$.
4. $x^2 - 5x + 6 = (x - 2)(x - 3)$, porque sus raíces son $2$ y $3$.
$$\frac{(x - 2)(x + 2) \cdot (x - 3)(x + 3) \cdot x(x + 1)}{x(x + 3) \cdot (x - 2)(x + 1) \cdot (x - 2)(x - 3)}$$
Simplificamos los factores comunes $x$, $x + 3$, $x + 1$, $x - 3$ y uno de los $x - 2$:
$$\frac{x + 2}{x - 2}$$
### Solución Ejercicio 4
Hacemos ceros debajo de la $x$ con $E_2 - 2E_1$ y $E_3 - 3E_1$:
$$\begin{cases} x + 2y - z = 3 \\ -5y + 5z = 0 \\ -5y + 4z = -2 \end{cases}$$
Ahora hacemos cero debajo de la $y$ con $E_3 - E_2$:
$$\begin{cases} x + 2y - z = 3 \\ -5y + 5z = 0 \\ -z = -2 \end{cases}$$
El sistema es escalonado y compatible determinado. Resolvemos de abajo arriba:
1. De la tercera ecuación, $z = 2$.
2. De la segunda, $-5y + 10 = 0 \Rightarrow y = 2$.
3. De la primera, $x + 4 - 2 = 3 \Rightarrow x = 1$.
La solución es $x = 1$, $y = 2$, $z = 2$.
Comprobación en la segunda y la tercera ecuación: $2 - 2 + 6 = 6$ y $3 + 2 + 2 = 7$.
### Solución Ejercicio 5
**a)** Buscamos raíces enteras entre los divisores de $6$ y aplicamos Ruffini con $x = -1$:
$$\begin{array}{r|rrrr} & 1 & -4 & 1 & 6 \\ -1 & & -1 & 5 & -6 \\ \hline & 1 & -5 & 6 & 0 \end{array}$$
Queda $x^2 - 5x + 6 = (x - 2)(x - 3)$, así que $x^3 - 4x^2 + x + 6 = (x + 1)(x - 2)(x - 3)$. Las raíces son $-1$, $2$ y $3$. Estudiamos el signo en cada intervalo:
1. En $(-\infty, -1)$, por ejemplo $x = -2$: $(-1)(-4)(-5) = -20 < 0$.
2. En $(-1, 2)$, por ejemplo $x = 0$: $(1)(-2)(-3) = 6 > 0$.
3. En $(2, 3)$, por ejemplo $x = 2{,}5$: $(3{,}5)(0{,}5)(-0{,}5) < 0$.
4. En $(3, +\infty)$, por ejemplo $x = 4$: $(5)(2)(1) = 10 > 0$.
La desigualdad no es estricta, así que las raíces entran. Solución: $[-1, 2] \cup [3, +\infty)$.
**b)** Pasamos todo a un miembro y operamos:
$$\frac{2x - 1}{x + 3} - 1 \ge 0 \Rightarrow \frac{2x - 1 - (x + 3)}{x + 3} \ge 0 \Rightarrow \frac{x - 4}{x + 3} \ge 0$$
El numerador se anula en $x = 4$ y el denominador en $x = -3$. Estudiamos el signo:
1. En $(-\infty, -3)$, por ejemplo $x = -4$: $\frac{-8}{-1} > 0$, cumple.
2. En $(-3, 4)$, por ejemplo $x = 0$: $\frac{-4}{3} < 0$, no cumple.
3. En $(4, +\infty)$, por ejemplo $x = 5$: $\frac{1}{8} > 0$, cumple.
$x = 4$ anula la fracción y entra; $x = -3$ anula el denominador y no entra. Solución: $(-\infty, -3) \cup [4, +\infty)$.
### Solución Ejercicio 6
Resolvemos cada inecuación por separado.
Primera: $x^2 - x - 6 = 0$ tiene raíces $x = \frac{1 \pm \sqrt{1 + 24}}{2} = \frac{1 \pm 5}{2}$, es decir, $x = -2$ y $x = 3$. La parábola se abre hacia arriba, así que es negativa entre las raíces. Como la desigualdad es estricta, la solución es $(-2, 3)$.
Segunda: multiplicamos por $6$, el mínimo común múltiplo de los denominadores:
$$3(x + 3) - 2(x - 1) \ge 12 \Rightarrow 3x + 9 - 2x + 2 \ge 12 \Rightarrow x \ge 1$$
Su solución es $[1, +\infty)$.
La solución del sistema es la intersección de ambas: $(-2, 3) \cap [1, +\infty) = [1, 3)$.
### Solución Ejercicio 7
Representamos cada recta frontera y elegimos el semiplano con un punto de prueba:
1. $x + 2y = 8$ pasa por $(0, 4)$ y $(8, 0)$. El punto $(0, 0)$ cumple $0 \le 8$: el semiplano es el que contiene al origen (por debajo de la recta).
2. $x - y = -1$, es decir, $y = x + 1$, pasa por $(0, 1)$ y $(2, 3)$. El punto $(0, 0)$ cumple $0 \ge -1$: el semiplano es el que contiene al origen (por debajo de la recta).
3. $y = 1$ es una recta horizontal y el semiplano es el que queda por encima.
Las rectas son frontera de la región porque las desigualdades no son estrictas.
![Región solución del sistema de inecuaciones](algebra-estadistica-2-region.png)
La región solución es el triángulo cuyos vértices son las intersecciones de las rectas dos a dos:
$$\begin{cases} x + 2y = 8 \\ y = x + 1 \end{cases} \Rightarrow x + 2x + 2 = 8 \Rightarrow x = 2 \Rightarrow (2, 3)$$
$$\begin{cases} x + 2y = 8 \\ y = 1 \end{cases} \Rightarrow x = 6 \Rightarrow (6, 1)$$
$$\begin{cases} y = x + 1 \\ y = 1 \end{cases} \Rightarrow x = 0 \Rightarrow (0, 1)$$
Por ejemplo, el punto $(2, 2)$ está dentro: $6 \le 8$, $0 \ge -1$ y $2 \ge 1$.
### Solución Ejercicio 8
**a)** Calculamos las sumas necesarias con $n = 5$: $\sum x_i = 15$, $\sum y_i = 30$, $\sum x_i^2 = 55$, $\sum y_i^2 = 208$ y $\sum x_i y_i = 106$.
$$\bar{x} = \frac{15}{5} = 3, \qquad \bar{y} = \frac{30}{5} = 6$$
$$\sigma_x^2 = \frac{55}{5} - 3^2 = 2 \Rightarrow \sigma_x = \sqrt{2} \approx 1{,}41$$
$$\sigma_y^2 = \frac{208}{5} - 6^2 = 41{,}6 - 36 = 5{,}6 \Rightarrow \sigma_y = \sqrt{5{,}6} \approx 2{,}37$$
$$\sigma_{xy} = \frac{106}{5} - 3 \cdot 6 = 21{,}2 - 18 = 3{,}2$$
**b)** El coeficiente de correlación es:
$$r = \frac{\sigma_{xy}}{\sigma_x \sigma_y} = \frac{3{,}2}{\sqrt{2} \cdot \sqrt{5{,}6}} = \frac{3{,}2}{\sqrt{11{,}2}} \approx 0{,}96$$
Es positivo y muy próximo a $1$: la correlación es lineal, directa y muy fuerte. Cuantas más horas se estudia, mejor nota se saca.
**c)** La pendiente de la recta de regresión de $y$ sobre $x$ es $\frac{\sigma_{xy}}{\sigma_x^2} = \frac{3{,}2}{2} = 1{,}6$:
$$y - \bar{y} = \frac{\sigma_{xy}}{\sigma_x^2}(x - \bar{x}) \Rightarrow y - 6 = 1{,}6(x - 3) \Rightarrow y = 1{,}6x + 1{,}2$$
Para $x = 4{,}5$: $y = 1{,}6 \cdot 4{,}5 + 1{,}2 = 8{,}4$.
La estimación es fiable porque $r \approx 0{,}96$ está muy cerca de $1$ y $x = 4{,}5$ está dentro del rango de los datos observados (de $1$ a $5$).
