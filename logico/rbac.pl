:- encoding(utf8).

% ==========================================
% 1. Jerarquia de roles
% ==========================================

hereda(usuario, visitante).
hereda(moderador, usuario).
hereda(admin, moderador).

% ==========================================
% 2. Permisos directos
% ==========================================

directo(visitante, ver).
directo(usuario, registrar).
directo(moderador, editar).
directo(admin, borrar).

% ==========================================
% 3. Usuarios del sistema
% ==========================================

usuario(pedro).
usuario(luis).
usuario(ana).
usuario(dora).

% ==========================================
% 4. Asignacion de roles
% ==========================================

rol(pedro, visitante).
rol(luis, usuario).
rol(ana, moderador).
rol(dora, admin).

% ==========================================
% 5. Reglas de permisos y herencia
% ==========================================

% Permisos directos
tiene(R, P) :-
    directo(R, P).

% Permisos heredados mediante recursion
tiene(R, P) :-
    hereda(R, S),
    tiene(S, P).

% Comprueba si un usuario tiene un permiso
puede(U, P) :-
    rol(U, R),
    tiene(R, P).

% ==========================================
% 6. Decision de acceso
% ==========================================

decision(Usuario, Permiso, Decision) :-
    ( puede(Usuario, Permiso) ->
        Decision = permitido
    ; usuario(Usuario) ->
        Decision = prohibido
    ;
        Decision = no_identificado
    ).