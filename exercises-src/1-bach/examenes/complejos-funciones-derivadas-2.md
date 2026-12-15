# Examen de números complejos y derivadas
### Ejercicio 1 (1,5 puntos) - Potencias y raíces de números complejos
Dado el número complejo $z = (1 - i)^6$:
- **a) (0,5p)** Calcula $z$ y exprésalo en forma binómica y en forma polar.
- **b) (0,75p)** Calcula todas las raíces cúbicas de $z$ y exprésalas en forma binómica.
- **c) (0,25p)** Representa las raíces en el plano complejo. ¿Qué figura forman?
### Ejercicio 2 (3 puntos) - Estudio completo de una función
Estudia la función $f(x) = \dfrac{x^2 - 3}{x - 2}$:
- **a) (0,5p)** Dominio y puntos de corte con los ejes.
- **b) (1p)** Asíntotas verticales, horizontales y oblicuas.
- **c) (1p)** Intervalos de crecimiento y decrecimiento, y extremos relativos.
- **d) (0,5p)** Representación gráfica aproximada.
### Ejercicio 3 (2,5 puntos) - Cálculo de derivadas
Calcula la derivada de cada función (0,5 puntos cada una):
- **a)** $f(x) = (2x^3 + 5x)^4$
- **b)** $f(x) = x^2 e^{3x}$
- **c)** $f(x) = \dfrac{x^2 - 1}{e^{x}}$
- **d)** $f(x) = \cos(x^3 - 2x)$
- **e)** $f(x) = \ln \dfrac{x^2}{\sqrt{x^2 + 1}}$
### Ejercicio 4 (3 puntos) - Problema de optimización
Se quiere construir un depósito sin tapa, con forma de prisma de base cuadrada y una capacidad de $32$ m$^3$. Se busca gastar la menor cantidad posible de chapa.
- **a) (0,75p)** Expresa la superficie de chapa en función del lado $x$ de la base e indica qué valores puede tomar $x$.
- **b) (1,5p)** Calcula el valor de $x$ que hace mínima la superficie.
- **c) (0,75p)** Justifica que es un mínimo y calcula las dimensiones del depósito y la superficie de chapa necesaria.
---
## Resolución
### Solución Ejercicio 1
**a)** Calculamos primero $(1 - i)^2 = 1 - 2i + i^2 = -2i$. Entonces:
$$z = (1 - i)^6 = \left[(1 - i)^2\right]^3 = (-2i)^3 = -8i^3 = 8i$$
Su módulo es $8$ y, como está sobre el semieje imaginario positivo, su argumento es $90^\circ$. En forma polar, $z = 8_{90^\circ}$.
**b)** Las raíces cúbicas tienen módulo $\sqrt[3]{8} = 2$ y argumentos $\dfrac{90^\circ + 360^\circ k}{3}$ con $k = 0, 1, 2$:
$$z_0 = 2_{30^\circ} \quad z_1 = 2_{150^\circ} \quad z_2 = 2_{270^\circ}$$
Pasamos a forma binómica con $2(\cos\alpha + i\operatorname{sen}\alpha)$:
$$z_0 = 2\left(\dfrac{\sqrt{3}}{2} + \dfrac{1}{2}i\right) = \sqrt{3} + i \qquad z_1 = 2\left(-\dfrac{\sqrt{3}}{2} + \dfrac{1}{2}i\right) = -\sqrt{3} + i$$
$$z_2 = 2(0 - i) = -2i$$
**c)** Las tres raíces están sobre la circunferencia de centro el origen y radio $2$, separadas $120^\circ$ entre sí. Sus afijos son los vértices de un triángulo equilátero.
### Solución Ejercicio 2
**a)** El denominador se anula en $x = 2$, luego $\operatorname{Dom} f = \mathbb{R} \setminus \{2\}$.
Con el eje $OY$: $f(0) = \dfrac{-3}{-2} = \dfrac{3}{2}$, punto $\left(0, \dfrac{3}{2}\right)$.
Con el eje $OX$: $f(x) = 0 \Rightarrow x^2 - 3 = 0 \Rightarrow x = \pm\sqrt{3}$, puntos $(-\sqrt{3}, 0)$ y $(\sqrt{3}, 0)$.
**b)** Asíntota vertical en $x = 2$, porque el denominador se anula y el numerador no ($2^2 - 3 = 1$):
$$\lim_{x \to 2^-} \dfrac{x^2 - 3}{x - 2} = \dfrac{1}{0^-} = -\infty \qquad \lim_{x \to 2^+} \dfrac{x^2 - 3}{x - 2} = \dfrac{1}{0^+} = +\infty$$
No hay asíntota horizontal, pues el grado del numerador es mayor que el del denominador:
$$\lim_{x \to \pm\infty} \dfrac{x^2 - 3}{x - 2} = \pm\infty$$
Asíntota oblicua $y = mx + n$:
$$m = \lim_{x \to \infty} \dfrac{f(x)}{x} = \lim_{x \to \infty} \dfrac{x^2 - 3}{x^2 - 2x} = 1$$
$$n = \lim_{x \to \infty} \left(\dfrac{x^2 - 3}{x - 2} - x\right) = \lim_{x \to \infty} \dfrac{2x - 3}{x - 2} = 2$$
La asíntota oblicua es $y = x + 2$. Como $f(x) - (x + 2) = \dfrac{1}{x - 2}$, la curva está por encima de la asíntota para $x > 2$ y por debajo para $x < 2$.
**c)** Derivamos:
$$f'(x) = \dfrac{2x(x - 2) - (x^2 - 3)}{(x - 2)^2} = \dfrac{x^2 - 4x + 3}{(x - 2)^2} = \dfrac{(x - 1)(x - 3)}{(x - 2)^2}$$
Se anula en $x = 1$ y $x = 3$. Estudiamos el signo de $f'$ (el denominador siempre es positivo) en los intervalos que determinan estos puntos y $x = 2$:
$$\begin{array}{c|cccc} & (-\infty, 1) & (1, 2) & (2, 3) & (3, +\infty) \\ \hline f'(x) & + & - & - & + \\ f(x) & \nearrow & \searrow & \searrow & \nearrow \end{array}$$
$f$ es creciente en $(-\infty, 1) \cup (3, +\infty)$ y decreciente en $(1, 2) \cup (2, 3)$.
Máximo relativo en $(1, 2)$, porque pasa de crecer a decrecer y $f(1) = \dfrac{-2}{-1} = 2$. Mínimo relativo en $(3, 6)$, porque pasa de decrecer a crecer y $f(3) = \dfrac{6}{1} = 6$.
**d)** La gráfica se dibuja con los datos anteriores:
1. Asíntota vertical $x = 2$ y asíntota oblicua $y = x + 2$.
2. Corta a los ejes en $(-\sqrt{3}, 0)$, $\left(0, \dfrac{3}{2}\right)$ y $(\sqrt{3}, 0)$, y pasa por el máximo $(1, 2)$ y por el mínimo $(3, 6)$.
3. A la izquierda de $x = 2$ la rama sube desde $-\infty$ cerca de $y = x + 2$ (por debajo), llega al máximo $(1, 2)$ y baja hacia $-\infty$ junto a la asíntota vertical.
4. A la derecha de $x = 2$ la rama baja desde $+\infty$ hasta el mínimo $(3, 6)$ y después sube acercándose a $y = x + 2$ por encima.
### Solución Ejercicio 3
**a)** Regla de la cadena:
$$f'(x) = 4(2x^3 + 5x)^3 \cdot (6x^2 + 5)$$
**b)** Derivada de un producto:
$$f'(x) = 2x e^{3x} + x^2 \cdot 3e^{3x} = x e^{3x}(3x + 2)$$
**c)** Derivada de un cociente:
$$f'(x) = \dfrac{2x e^{x} - (x^2 - 1)e^{x}}{e^{2x}} = \dfrac{e^{x}(-x^2 + 2x + 1)}{e^{2x}} = \dfrac{-x^2 + 2x + 1}{e^{x}}$$
**d)** Regla de la cadena:
$$f'(x) = -\operatorname{sen}(x^3 - 2x) \cdot (3x^2 - 2) = -(3x^2 - 2)\operatorname{sen}(x^3 - 2x)$$
**e)** Antes de derivar simplificamos con las propiedades de los logaritmos:
$$f(x) = 2\ln x - \dfrac{1}{2}\ln(x^2 + 1)$$
$$f'(x) = \dfrac{2}{x} - \dfrac{1}{2} \cdot \dfrac{2x}{x^2 + 1} = \dfrac{2}{x} - \dfrac{x}{x^2 + 1} = \dfrac{2(x^2 + 1) - x^2}{x(x^2 + 1)} = \dfrac{x^2 + 2}{x(x^2 + 1)}$$
### Solución Ejercicio 4
**a)** Sea $x$ el lado de la base y $h$ la altura, en metros. La capacidad fija la altura:
$$x^2 h = 32 \Rightarrow h = \dfrac{32}{x^2}$$
Sin tapa, la chapa es la base más las cuatro caras laterales:
$$S = x^2 + 4xh = x^2 + 4x \cdot \dfrac{32}{x^2} \Rightarrow S(x) = x^2 + \dfrac{128}{x}$$
Basta con que sea $x > 0$, es decir, $x \in (0, +\infty)$.
**b)** Derivamos:
$$S'(x) = 2x - \dfrac{128}{x^2} = \dfrac{2x^3 - 128}{x^2}$$
$$S'(x) = 0 \Rightarrow 2x^3 = 128 \Rightarrow x^3 = 64 \Rightarrow x = 4$$
**c)** Estudiamos el signo de $S'$ en el dominio: $S'(2) = 4 - 32 < 0$ y $S'(8) = 16 - 2 > 0$. Pasa de decreciente a creciente en $x = 4$, luego es un mínimo.
Con $x = 4$ m, la altura es $h = \dfrac{32}{16} = 2$ m. El depósito mide $4 \times 4$ m de base y $2$ m de alto, y la superficie mínima de chapa es:
$$S(4) = 16 + \dfrac{128}{4} = 16 + 32 = 48 \text{ m}^2$$
