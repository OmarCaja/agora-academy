# Examen de álgebra y estadística bidimensional
### Ejercicio 1 (1 punto) - Desarrollo de logaritmos
Desarrolla el siguiente logaritmo aplicando sus propiedades y simplifica todo lo posible los términos numéricos:
$$\log \frac{100\,x^4\,\sqrt[3]{y^2}}{\sqrt{1000\,z^3}}$$
### Ejercicio 2 (1,25 puntos) - Logaritmos en distintas bases
Expresa como un único logaritmo en base $3$ la siguiente expresión:
$$2\log_3 5 + \log_9 16 - \log_{27} 8 + 2 - \log_{1/3} 4$$
### Ejercicio 3 (1,25 puntos) - Fracciones algebraicas
Opera y simplifica:
$$\frac{x^2 - 9}{x^2 - 2x} \cdot \frac{x^2 - 1}{x^2 + 4x + 3} : \frac{x^2 - 4x + 3}{x^2 - x}$$
### Ejercicio 4 (1,5 puntos) - Método de Gauss
Resuelve el siguiente sistema por el método de Gauss:
$$\begin{cases} x - y + 2z = 9 \\ 2x + y - z = 0 \\ 3x + 2y + z = 7 \end{cases}$$
### Ejercicio 5 (1 punto) - Inecuaciones
Resuelve las siguientes inecuaciones y expresa la solución en forma de intervalo:
- **a) (0,5p)** $x^3 - 2x^2 - 5x + 6 \le 0$
- **b) (0,5p)** $\dfrac{x + 5}{x - 1} \le 2$
### Ejercicio 6 (1 punto) - Sistema de inecuaciones con una incógnita
Resuelve el siguiente sistema y expresa la solución en forma de intervalo:
$$\begin{cases} x^2 - 3x - 10 \le 0 \\ \dfrac{x - 2}{3} - \dfrac{x + 1}{4} > -\dfrac{2}{3} \end{cases}$$
### Ejercicio 7 (1,5 puntos) - Sistema de inecuaciones con dos incógnitas
Representa gráficamente la región solución del siguiente sistema y calcula sus vértices:
$$\begin{cases} x + y \le 7 \\ x - 2y \le 1 \\ x \ge 1 \end{cases}$$
### Ejercicio 8 (1,5 puntos) - Estadística bidimensional
Un concesionario ha anotado la antigüedad $x$ (en años) y el precio de venta $y$ (en miles de euros) de cinco coches de segunda mano del mismo modelo:
$$\begin{array}{c|ccccc} x & 1 & 2 & 3 & 4 & 5 \\ \hline y & 18 & 16 & 13 & 11 & 7 \end{array}$$
- **a) (0,5p)** Calcula las medias, las desviaciones típicas y la covarianza.
- **b) (0,5p)** Calcula el coeficiente de correlación e interpreta su valor.
- **c) (0,5p)** Halla la recta de regresión de $y$ sobre $x$ y estima el precio de un coche de $3{,}5$ años. ¿Es fiable la estimación?
---
## Resolución
### Solución Ejercicio 1
Aplicamos $\log \frac{M}{N} = \log M - \log N$, $\log (M \cdot N) = \log M + \log N$ y $\log M^n = n \log M$, escribiendo las raíces como potencias:
$$\log \frac{100\,x^4\,y^{2/3}}{(1000\,z^3)^{1/2}} = \log 100 + \log x^4 + \log y^{2/3} - \frac{1}{2}\log (1000\,z^3)$$
$$= 2 + 4\log x + \frac{2}{3}\log y - \frac{1}{2}\left(\log 1000 + 3\log z\right)$$
$$= 2 + 4\log x + \frac{2}{3}\log y - \frac{3}{2} - \frac{3}{2}\log z$$
Agrupando los términos numéricos, $2 - \frac{3}{2} = \frac{1}{2}$:
$$\log \frac{100\,x^4\,\sqrt[3]{y^2}}{\sqrt{1000\,z^3}} = \frac{1}{2} + 4\log x + \frac{2}{3}\log y - \frac{3}{2}\log z$$
### Solución Ejercicio 2
Pasamos cada logaritmo a base $3$ con el cambio de base $\log_a M = \dfrac{\log_3 M}{\log_3 a}$:
$$\log_9 16 = \frac{\log_3 16}{\log_3 9} = \frac{\log_3 4^2}{2} = \log_3 4$$
$$\log_{27} 8 = \frac{\log_3 8}{\log_3 27} = \frac{\log_3 2^3}{3} = \log_3 2$$
$$\log_{1/3} 4 = \frac{\log_3 4}{\log_3 \frac{1}{3}} = \frac{\log_3 4}{-1} = -\log_3 4$$
Además, $2\log_3 5 = \log_3 25$ y $2 = \log_3 3^2 = \log_3 9$. Sustituimos:
$$\log_3 25 + \log_3 4 - \log_3 2 + \log_3 9 + \log_3 4$$
Agrupamos con las propiedades del producto y del cociente:
$$\log_3 \frac{25 \cdot 4 \cdot 9 \cdot 4}{2} = \log_3 \frac{3600}{2} = \log_3 1800$$
### Solución Ejercicio 3
Dividir es multiplicar por la fracción inversa:
$$\frac{x^2 - 9}{x^2 - 2x} \cdot \frac{x^2 - 1}{x^2 + 4x + 3} \cdot \frac{x^2 - x}{x^2 - 4x + 3}$$
Factorizamos cada polinomio:
1. $x^2 - 9 = (x - 3)(x + 3)$ y $x^2 - 1 = (x - 1)(x + 1)$ (diferencias de cuadrados).
2. $x^2 - 2x = x(x - 2)$ y $x^2 - x = x(x - 1)$ (factor común).
3. $x^2 + 4x + 3 = (x + 1)(x + 3)$, porque sus raíces son $-1$ y $-3$.
4. $x^2 - 4x + 3 = (x - 1)(x - 3)$, porque sus raíces son $1$ y $3$.
$$\frac{(x - 3)(x + 3) \cdot (x - 1)(x + 1) \cdot x(x - 1)}{x(x - 2) \cdot (x + 1)(x + 3) \cdot (x - 1)(x - 3)}$$
Simplificamos los factores comunes $x$, $x - 3$, $x + 3$, $x + 1$ y uno de los $x - 1$:
$$\frac{x - 1}{x - 2}$$
### Solución Ejercicio 4
Hacemos ceros debajo de la $x$ con $E_2 - 2E_1$ y $E_3 - 3E_1$:
$$\begin{cases} x - y + 2z = 9 \\ 3y - 5z = -18 \\ 5y - 5z = -20 \end{cases}$$
Dividimos la tercera ecuación entre $5$ y la colocamos en segundo lugar:
$$\begin{cases} x - y + 2z = 9 \\ y - z = -4 \\ 3y - 5z = -18 \end{cases}$$
Ahora hacemos cero debajo de la $y$ con $E_3 - 3E_2$:
$$\begin{cases} x - y + 2z = 9 \\ y - z = -4 \\ -2z = -6 \end{cases}$$
El sistema es escalonado y compatible determinado. Resolvemos de abajo arriba:
1. De la tercera ecuación, $z = 3$.
2. De la segunda, $y - 3 = -4 \Rightarrow y = -1$.
3. De la primera, $x + 1 + 6 = 9 \Rightarrow x = 2$.
La solución es $x = 2$, $y = -1$, $z = 3$.
Comprobación en la segunda y la tercera ecuación: $4 - 1 - 3 = 0$ y $6 - 2 + 3 = 7$.
### Solución Ejercicio 5
**a)** Buscamos raíces enteras entre los divisores de $6$ y aplicamos Ruffini con $x = 1$:
$$\begin{array}{r|rrrr} & 1 & -2 & -5 & 6 \\ 1 & & 1 & -1 & -6 \\ \hline & 1 & -1 & -6 & 0 \end{array}$$
Queda $x^2 - x - 6 = (x + 2)(x - 3)$, así que $x^3 - 2x^2 - 5x + 6 = (x - 1)(x + 2)(x - 3)$. Las raíces son $-2$, $1$ y $3$. Estudiamos el signo en cada intervalo:
1. En $(-\infty, -2)$, por ejemplo $x = -3$: $(-4)(-1)(-6) = -24 < 0$.
2. En $(-2, 1)$, por ejemplo $x = 0$: $(-1)(2)(-3) = 6 > 0$.
3. En $(1, 3)$, por ejemplo $x = 2$: $(1)(4)(-1) = -4 < 0$.
4. En $(3, +\infty)$, por ejemplo $x = 4$: $(3)(6)(1) = 18 > 0$.
La desigualdad no es estricta, así que las raíces entran. Solución: $(-\infty, -2] \cup [1, 3]$.
**b)** Pasamos todo a un miembro y operamos:
$$\frac{x + 5}{x - 1} - 2 \le 0 \Rightarrow \frac{x + 5 - 2(x - 1)}{x - 1} \le 0 \Rightarrow \frac{7 - x}{x - 1} \le 0$$
El numerador se anula en $x = 7$ y el denominador en $x = 1$. Estudiamos el signo:
1. En $(-\infty, 1)$, por ejemplo $x = 0$: $\frac{7}{-1} < 0$, cumple.
2. En $(1, 7)$, por ejemplo $x = 2$: $\frac{5}{1} > 0$, no cumple.
3. En $(7, +\infty)$, por ejemplo $x = 8$: $\frac{-1}{7} < 0$, cumple.
$x = 7$ anula la fracción y entra; $x = 1$ anula el denominador y no entra. Solución: $(-\infty, 1) \cup [7, +\infty)$.
### Solución Ejercicio 6
Resolvemos cada inecuación por separado.
Primera: $x^2 - 3x - 10 = 0$ tiene raíces $x = \frac{3 \pm \sqrt{9 + 40}}{2} = \frac{3 \pm 7}{2}$, es decir, $x = -2$ y $x = 5$. La parábola se abre hacia arriba, así que es negativa entre las raíces. Como la desigualdad no es estricta, la solución es $[-2, 5]$.
Segunda: multiplicamos por $12$, el mínimo común múltiplo de los denominadores:
$$4(x - 2) - 3(x + 1) > -8 \Rightarrow 4x - 8 - 3x - 3 > -8 \Rightarrow x > 3$$
Su solución es $(3, +\infty)$.
La solución del sistema es la intersección de ambas: $[-2, 5] \cap (3, +\infty) = (3, 5]$.
### Solución Ejercicio 7
Representamos cada recta frontera y elegimos el semiplano con un punto de prueba:
1. $x + y = 7$ pasa por $(0, 7)$ y $(7, 0)$. El punto $(0, 0)$ cumple $0 \le 7$: el semiplano es el que contiene al origen (por debajo de la recta).
2. $x - 2y = 1$, es decir, $y = \frac{x - 1}{2}$, pasa por $(1, 0)$ y $(5, 2)$. El punto $(0, 0)$ cumple $0 \le 1$: el semiplano es el que contiene al origen (por encima de la recta).
3. $x = 1$ es una recta vertical y el semiplano es el que queda a su derecha.
Las rectas son frontera de la región porque las desigualdades no son estrictas.
![Región solución del sistema de inecuaciones](algebra-estadistica-3-region.png)
La región solución es el triángulo cuyos vértices son las intersecciones de las rectas dos a dos:
$$\begin{cases} x + y = 7 \\ x - 2y = 1 \end{cases} \Rightarrow 3y = 6 \Rightarrow y = 2 \Rightarrow (5, 2)$$
$$\begin{cases} x + y = 7 \\ x = 1 \end{cases} \Rightarrow y = 6 \Rightarrow (1, 6)$$
$$\begin{cases} x - 2y = 1 \\ x = 1 \end{cases} \Rightarrow y = 0 \Rightarrow (1, 0)$$
Por ejemplo, el punto $(2, 2)$ está dentro: $4 \le 7$, $-2 \le 1$ y $2 \ge 1$.
### Solución Ejercicio 8
**a)** Calculamos las sumas necesarias con $n = 5$: $\sum x_i = 15$, $\sum y_i = 65$, $\sum x_i^2 = 55$, $\sum y_i^2 = 919$ y $\sum x_i y_i = 168$.
$$\bar{x} = \frac{15}{5} = 3, \qquad \bar{y} = \frac{65}{5} = 13$$
$$\sigma_x^2 = \frac{55}{5} - 3^2 = 2 \Rightarrow \sigma_x = \sqrt{2} \approx 1{,}41$$
$$\sigma_y^2 = \frac{919}{5} - 13^2 = 183{,}8 - 169 = 14{,}8 \Rightarrow \sigma_y = \sqrt{14{,}8} \approx 3{,}85$$
$$\sigma_{xy} = \frac{168}{5} - 3 \cdot 13 = 33{,}6 - 39 = -5{,}4$$
**b)** El coeficiente de correlación es:
$$r = \frac{\sigma_{xy}}{\sigma_x \sigma_y} = \frac{-5{,}4}{\sqrt{2} \cdot \sqrt{14{,}8}} = \frac{-5{,}4}{\sqrt{29{,}6}} \approx -0{,}99$$
Es negativo y muy próximo a $-1$: la correlación es lineal, inversa y muy fuerte. Cuantos más años tiene el coche, menor es su precio.
**c)** La pendiente de la recta de regresión de $y$ sobre $x$ es $\frac{\sigma_{xy}}{\sigma_x^2} = \frac{-5{,}4}{2} = -2{,}7$:
$$y - \bar{y} = \frac{\sigma_{xy}}{\sigma_x^2}(x - \bar{x}) \Rightarrow y - 13 = -2{,}7(x - 3) \Rightarrow y = -2{,}7x + 21{,}1$$
Para $x = 3{,}5$: $y = -2{,}7 \cdot 3{,}5 + 21{,}1 = 11{,}65$, es decir, un precio de unos $11\,650$ euros.
La estimación es fiable porque $r \approx -0{,}99$ está muy cerca de $-1$ y $x = 3{,}5$ está dentro del rango de los datos observados (de $1$ a $5$).
