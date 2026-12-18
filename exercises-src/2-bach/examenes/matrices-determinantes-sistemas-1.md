# Examen de matrices, determinantes y sistemas
### Ejercicio 1 (1 punto) - Ecuación matricial
Halla la matriz $X$ que verifica $AX-B=2X$, siendo $A=\begin{pmatrix}5&1\\5&4\end{pmatrix}$ y $B=\begin{pmatrix}1&1\\1&2\end{pmatrix}$.
### Ejercicio 2 (1,25 puntos) - Operaciones con matrices
Dadas las matrices $A=\begin{pmatrix}1&2&0\\-1&0&1\\2&1&-1\end{pmatrix}$ y $B=\begin{pmatrix}0&1&-1\\2&-1&0\\1&0&3\end{pmatrix}$, calcula:
- **a) (0,25p)** $A^2$
- **b) (0,25p)** $2A-3B$
- **c) (0,5p)** $AB-BA$
- **d) (0,25p)** $A^t$, $B^t$ y comprueba que $(AB)^t=B^tA^t$
### Ejercicio 3 (1,25 puntos) - Matriz inversa
Dada la matriz $C=\begin{pmatrix}1&2&0\\0&1&1\\1&2&1\end{pmatrix}$:
- **a) (0,5p)** Calcula $C^{-1}$ mediante determinantes (matriz adjunta).
- **b) (0,5p)** Calcula de nuevo $C^{-1}$ por el método de Gauss-Jordan.
- **c) (0,25p)** Comprueba que la matriz obtenida es efectivamente la inversa de $C$.
### Ejercicio 4 (1 punto) - Propiedades de los determinantes
Sabiendo que $\begin{vmatrix}a&b&c\\d&e&f\\g&h&i\end{vmatrix}=3$, calcula, sin desarrollar los determinantes:
- **a) (0,25p)** $\begin{vmatrix}d&e&f\\a&b&c\\g&h&i\end{vmatrix}$
- **b) (0,25p)** $\begin{vmatrix}2a&2b&2c\\d&e&f\\3g&3h&3i\end{vmatrix}$
- **c) (0,25p)** $\begin{vmatrix}a&b&c\\d+2a&e+2b&f+2c\\g&h&i\end{vmatrix}$
- **d) (0,25p)** $\lvert 2A\rvert$ y $\lvert A^{-1}\rvert$, siendo $A=\begin{pmatrix}a&b&c\\d&e&f\\g&h&i\end{pmatrix}$
### Ejercicio 5 (1 punto) - Rango según un parámetro
Estudia el rango de la matriz $A=\begin{pmatrix}a&1&1\\1&a&1\\1&1&a\end{pmatrix}$ según los valores de $a$.
### Ejercicio 6 (1,75 puntos) - Discusión de un sistema
Dado el sistema
$$\begin{cases} x+y+z=1 \\ x+2y+az=2 \\ 2x+(a+1)y+3z=3\end{cases}$$
- **a) (0,75p)** Discútelo según los valores del parámetro $a$.
- **b) (0,5p)** Resuélvelo para $a=1$.
- **c) (0,5p)** Resuélvelo para $a=2$.
### Ejercicio 7 (0,75 puntos) - Método de Gauss
Resuelve por el método de Gauss el sistema
$$\begin{cases} x+2y-z=-6 \\ 2x-y+3z=13 \\ -x+3y+z=-4\end{cases}$$
### Ejercicio 8 (0,75 puntos) - Regla de Cramer
Resuelve por la regla de Cramer el sistema
$$\begin{cases} 2x-y+z=2 \\ x+3y-2z=7 \\ 3x+y+z=6\end{cases}$$
### Ejercicio 9 (0,75 puntos) - Resolución matricial
Escribe el siguiente sistema en forma matricial $AX=B$ y resuélvelo despejando $X$:
$$\begin{cases} 2x+y=1 \\ x+y+z=2 \\ y+3z=5\end{cases}$$
### Ejercicio 10 (0,5 puntos) - Sistema sencillo
Resuelve el sistema
$$\begin{cases} y=2x-1 \\ z=x+3 \\ x+y+z=10\end{cases}$$
---
## Resolución
### Solución Ejercicio 1
Pasamos los términos con $X$ a un lado y sacamos factor común por la izquierda:
$$AX-2X=B\ \Rightarrow\ (A-2I)X=B\ \Rightarrow\ X=(A-2I)^{-1}B$$
$$A-2I=\begin{pmatrix}3&1\\5&2\end{pmatrix},\qquad \lvert A-2I\rvert=6-5=1\neq 0$$
$$(A-2I)^{-1}=\begin{pmatrix}2&-1\\-5&3\end{pmatrix}$$
$$X=\begin{pmatrix}2&-1\\-5&3\end{pmatrix}\begin{pmatrix}1&1\\1&2\end{pmatrix}=\begin{pmatrix}1&0\\-2&1\end{pmatrix}$$
Comprobación: $AX-B=\begin{pmatrix}5&1\\5&4\end{pmatrix}\begin{pmatrix}1&0\\-2&1\end{pmatrix}-\begin{pmatrix}1&1\\1&2\end{pmatrix}=\begin{pmatrix}3&1\\-3&4\end{pmatrix}-\begin{pmatrix}1&1\\1&2\end{pmatrix}=\begin{pmatrix}2&0\\-4&2\end{pmatrix}=2X$.
### Solución Ejercicio 2
**a)**
$$A^2=\begin{pmatrix}1&2&0\\-1&0&1\\2&1&-1\end{pmatrix}\begin{pmatrix}1&2&0\\-1&0&1\\2&1&-1\end{pmatrix}=\begin{pmatrix}-1&2&2\\1&-1&-1\\-1&3&2\end{pmatrix}$$
**b)**
$$2A-3B=\begin{pmatrix}2&4&0\\-2&0&2\\4&2&-2\end{pmatrix}-\begin{pmatrix}0&3&-3\\6&-3&0\\3&0&9\end{pmatrix}=\begin{pmatrix}2&1&3\\-8&3&2\\1&2&-11\end{pmatrix}$$
**c)**
$$AB=\begin{pmatrix}4&-1&-1\\1&-1&4\\1&1&-5\end{pmatrix},\qquad BA=\begin{pmatrix}-3&-1&2\\3&4&-1\\7&5&-3\end{pmatrix}$$
$$AB-BA=\begin{pmatrix}7&0&-3\\-2&-5&5\\-6&-4&-2\end{pmatrix}$$
Como $AB-BA\neq O$, las matrices $A$ y $B$ no conmutan.
**d)** La traspuesta se obtiene cambiando filas por columnas:
$$A^t=\begin{pmatrix}1&-1&2\\2&0&1\\0&1&-1\end{pmatrix},\qquad B^t=\begin{pmatrix}0&2&1\\1&-1&0\\-1&0&3\end{pmatrix}$$
Usando $AB$ del apartado c):
$$(AB)^t=\begin{pmatrix}4&1&1\\-1&-1&1\\-1&4&-5\end{pmatrix}$$
$$B^tA^t=\begin{pmatrix}0&2&1\\1&-1&0\\-1&0&3\end{pmatrix}\begin{pmatrix}1&-1&2\\2&0&1\\0&1&-1\end{pmatrix}=\begin{pmatrix}4&1&1\\-1&-1&1\\-1&4&-5\end{pmatrix}$$
Ambas coinciden, luego $(AB)^t=B^tA^t$.
### Solución Ejercicio 3
**a)** Desarrollando por la primera fila:
$$\lvert C\rvert=1\cdot(1-2)-2\cdot(0-1)+0=1\neq 0$$
luego $C$ tiene inversa. Matriz de adjuntos y su traspuesta:
$$\operatorname{Adj}(C)=\begin{pmatrix}-1&1&-1\\-2&1&0\\2&-1&1\end{pmatrix},\qquad \operatorname{Adj}(C)^t=\begin{pmatrix}-1&-2&2\\1&1&-1\\-1&0&1\end{pmatrix}$$
$$C^{-1}=\dfrac{1}{\lvert C\rvert}\operatorname{Adj}(C)^t=\begin{pmatrix}-1&-2&2\\1&1&-1\\-1&0&1\end{pmatrix}$$
**b)** Partimos de $(C\mid I)$:
$$\left(\begin{array}{ccc|ccc}1&2&0&1&0&0\\0&1&1&0&1&0\\1&2&1&0&0&1\end{array}\right)\xrightarrow{F_3-F_1}\left(\begin{array}{ccc|ccc}1&2&0&1&0&0\\0&1&1&0&1&0\\0&0&1&-1&0&1\end{array}\right)$$
$$\xrightarrow{F_2-F_3}\left(\begin{array}{ccc|ccc}1&2&0&1&0&0\\0&1&0&1&1&-1\\0&0&1&-1&0&1\end{array}\right)\xrightarrow{F_1-2F_2}\left(\begin{array}{ccc|ccc}1&0&0&-1&-2&2\\0&1&0&1&1&-1\\0&0&1&-1&0&1\end{array}\right)$$
Se obtiene la misma matriz: $C^{-1}=\begin{pmatrix}-1&-2&2\\1&1&-1\\-1&0&1\end{pmatrix}$.
**c)**
$$C\cdot C^{-1}=\begin{pmatrix}1&2&0\\0&1&1\\1&2&1\end{pmatrix}\begin{pmatrix}-1&-2&2\\1&1&-1\\-1&0&1\end{pmatrix}=\begin{pmatrix}1&0&0\\0&1&0\\0&0&1\end{pmatrix}=I$$
### Solución Ejercicio 4
**a)** Se han intercambiado la primera y la segunda fila, y al intercambiar dos filas el determinante cambia de signo:
$$\begin{vmatrix}d&e&f\\a&b&c\\g&h&i\end{vmatrix}=-3$$
**b)** Si se multiplica una fila por un número, el determinante queda multiplicado por ese número. Aquí la primera fila va multiplicada por $2$ y la tercera por $3$:
$$\begin{vmatrix}2a&2b&2c\\d&e&f\\3g&3h&3i\end{vmatrix}=2\cdot 3\cdot 3=18$$
**c)** A la segunda fila se le ha sumado el doble de la primera, y sumar a una fila un múltiplo de otra no cambia el determinante:
$$\begin{vmatrix}a&b&c\\d+2a&e+2b&f+2c\\g&h&i\end{vmatrix}=3$$
**d)** $2A$ multiplica por $2$ cada una de las tres filas, luego
$$\lvert 2A\rvert=2^3\lvert A\rvert=8\cdot 3=24$$
Como $A\cdot A^{-1}=I$, $\lvert A\rvert\cdot\lvert A^{-1}\rvert=\lvert I\rvert=1$, luego
$$\lvert A^{-1}\rvert=\dfrac{1}{\lvert A\rvert}=\dfrac13$$
### Solución Ejercicio 5
Por la regla de Sarrus:
$$\lvert A\rvert=a^3+1+1-a-a-a=a^3-3a+2=(a-1)^2(a+2)$$
que se anula para $a=1$ y $a=-2$.
1. Si $a\neq 1$ y $a\neq -2$: $\lvert A\rvert\neq 0$, luego $\operatorname{rg}(A)=3$.
2. Si $a=1$: las tres filas son $(1,1,1)$, iguales y no nulas, luego $\operatorname{rg}(A)=1$.
3. Si $a=-2$: $\lvert A\rvert=0$ y $\begin{vmatrix}-2&1\\1&-2\end{vmatrix}=3\neq 0$, luego $\operatorname{rg}(A)=2$.
### Solución Ejercicio 6
**a)** Matriz de coeficientes $M$ y ampliada $M^*$:
$$M=\begin{pmatrix}1&1&1\\1&2&a\\2&a+1&3\end{pmatrix},\qquad M^*=\left(\begin{array}{ccc|c}1&1&1&1\\1&2&a&2\\2&a+1&3&3\end{array}\right)$$
$$\lvert M\rvert=1\cdot(6-a^2-a)-1\cdot(3-2a)+1\cdot(a+1-4)=-a^2+2a=-a(a-2)$$
1. Si $a\neq 0$ y $a\neq 2$: $\operatorname{rg}(M)=\operatorname{rg}(M^*)=3=$ número de incógnitas. Sistema compatible determinado.
2. Si $a=0$: $\begin{vmatrix}1&1\\1&2\end{vmatrix}=1\neq 0$, luego $\operatorname{rg}(M)=2$. En $M^*$, con las columnas 1.ª, 2.ª y de términos independientes: $\begin{vmatrix}1&1&1\\1&2&2\\2&1&3\end{vmatrix}=4+1-3=2\neq 0$, luego $\operatorname{rg}(M^*)=3$. Sistema incompatible.
3. Si $a=2$: la tercera ecuación $2x+3y+3z=3$ es la suma de las dos primeras, así que $\operatorname{rg}(M)=\operatorname{rg}(M^*)=2<3$. Sistema compatible indeterminado.
**b)** Para $a=1$:
$$\begin{cases} x+y+z=1 \\ x+2y+z=2 \\ 2x+2y+3z=3\end{cases}$$
Restando la primera a la segunda, $y=1$. Entonces $x+z=0$ y $2x+3z=1$; con $x=-z$ queda $z=1$, $x=-1$.
Solución: $(x,y,z)=(-1,1,1)$.
**c)** Para $a=2$ basta con las dos primeras ecuaciones:
$$\begin{cases} x+y+z=1 \\ x+2y+2z=2\end{cases}$$
Restándolas, $y+z=1$, y entonces $x=1-(y+z)=0$. Tomando $z=\lambda$:
$$(x,y,z)=(0,\ 1-\lambda,\ \lambda),\quad \lambda\in\mathbb{R}$$
### Solución Ejercicio 7
$$\left(\begin{array}{ccc|c}1&2&-1&-6\\2&-1&3&13\\-1&3&1&-4\end{array}\right)\xrightarrow[F_3+F_1]{F_2-2F_1}\left(\begin{array}{ccc|c}1&2&-1&-6\\0&-5&5&25\\0&5&0&-10\end{array}\right)\xrightarrow{F_3+F_2}\left(\begin{array}{ccc|c}1&2&-1&-6\\0&-5&5&25\\0&0&5&15\end{array}\right)$$
Resolviendo de abajo arriba:
1. $5z=15\Rightarrow z=3$.
2. $-5y+15=25\Rightarrow y=-2$.
3. $x-4-3=-6\Rightarrow x=1$.
Solución: $(x,y,z)=(1,-2,3)$.
### Solución Ejercicio 8
$$\lvert A\rvert=\begin{vmatrix}2&-1&1\\1&3&-2\\3&1&1\end{vmatrix}=2\cdot 5+1\cdot 7+1\cdot(-8)=9\neq 0$$
El sistema es compatible determinado y se puede aplicar Cramer:
$$x=\dfrac{\begin{vmatrix}2&-1&1\\7&3&-2\\6&1&1\end{vmatrix}}{9}=\dfrac{18}{9}=2,\qquad y=\dfrac{\begin{vmatrix}2&2&1\\1&7&-2\\3&6&1\end{vmatrix}}{9}=\dfrac{9}{9}=1,\qquad z=\dfrac{\begin{vmatrix}2&-1&2\\1&3&7\\3&1&6\end{vmatrix}}{9}=\dfrac{-9}{9}=-1$$
Solución: $(x,y,z)=(2,1,-1)$.
### Solución Ejercicio 9
$$\underbrace{\begin{pmatrix}2&1&0\\1&1&1\\0&1&3\end{pmatrix}}_{A}\underbrace{\begin{pmatrix}x\\y\\z\end{pmatrix}}_{X}=\underbrace{\begin{pmatrix}1\\2\\5\end{pmatrix}}_{B}\ \Rightarrow\ X=A^{-1}B$$
$$\lvert A\rvert=2\cdot(3-1)-1\cdot(3-0)+0=1\neq 0$$
$$\operatorname{Adj}(A)=\begin{pmatrix}2&-3&1\\-3&6&-2\\1&-2&1\end{pmatrix}=\operatorname{Adj}(A)^t\ \Rightarrow\ A^{-1}=\begin{pmatrix}2&-3&1\\-3&6&-2\\1&-2&1\end{pmatrix}$$
$$X=\begin{pmatrix}2&-3&1\\-3&6&-2\\1&-2&1\end{pmatrix}\begin{pmatrix}1\\2\\5\end{pmatrix}=\begin{pmatrix}1\\-1\\2\end{pmatrix}$$
Solución: $(x,y,z)=(1,-1,2)$.
### Solución Ejercicio 10
Sustituyendo $y$ y $z$ en la tercera ecuación:
$$x+(2x-1)+(x+3)=10\ \Rightarrow\ 4x+2=10\ \Rightarrow\ x=2$$
Entonces $y=2\cdot 2-1=3$ y $z=2+3=5$.
Solución: $(x,y,z)=(2,3,5)$.
